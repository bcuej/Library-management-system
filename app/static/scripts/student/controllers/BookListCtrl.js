'use strict';

/**
 * 图书列表控制器
 * 处理图书查询、筛选和借阅功能
 */
studentApp.controller('BookListCtrl', ['$scope', '$location', '$window', '$http', 'apiService', 'authService', function($scope, $location, $window, $http, apiService, authService) {
    
    // 初始化数据
    $scope.books = [];           // 图书列表
    $scope.bookTypes = [];       // 图书分类列表
    $scope.filteredBooks = [];   // 筛选后的图书列表
    
    // 筛选条件
    $scope.searchKeyword = '';   // 搜索关键词
    $scope.selectedTypeId = '';  // 选中的分类ID
    
    // 分页
    $scope.currentPage = 1;
    $scope.pageSize = 12;
    $scope.totalItems = 0;
    
    // 计算总页数
    $scope.getTotalPages = function() {
        return Math.ceil($scope.totalItems / $scope.pageSize);
    };
    
    // 状态
    $scope.isLoading = false;
    // 使用 $rootScope.currentUser（在 studentApp.js 中已设置）
    $scope.currentUser = authService.getCurrentUser();
    
    // 收藏和预约状态缓存
    $scope.favoriteStatus = {};  // {bookNum: true/false}
    $scope.reservationStatus = {}; // {bookNum: true/false}
    
    // 监听 $rootScope.currentUser 的变化
    $scope.$watch(function() {
        return $scope.$root.currentUser;
    }, function(newUser) {
        $scope.currentUser = newUser;
    }, true);
    
    /**
     * 加载图书分类列表
     */
    function loadBookTypes() {
        // 调用后台接口获取分类
        // 注意：如果后台有 /api/student/types 接口，优先使用
        // 否则使用通用的 /seeAllType 接口（需要直接调用，不使用 apiService）
        $http.get('/seeAllType').then(function(response) {
            $scope.bookTypes = response.data || [];
            // 添加"全部"选项
            $scope.bookTypes.unshift({
                Sort_id: '',
                Sort_name: '全部'
            });
        }, function(error) {
            console.error('加载分类失败:', error);
            // 如果失败，尝试使用学生专用接口
            apiService.get('/types').then(function(response) {
                $scope.bookTypes = response.data || response || [];
                $scope.bookTypes.unshift({
                    Sort_id: '',
                    Sort_name: '全部'
                });
            }, function(err) {
                console.error('加载分类失败:', err);
            });
        });
    }
    
    /**
     * 加载图书列表
     */
    function loadBooks() {
        $scope.isLoading = true;
        
        // 构建查询参数
        var params = {};
        if ($scope.searchKeyword) {
            params.keyword = $scope.searchKeyword;
        }
        if ($scope.selectedTypeId) {
            params.typeId = $scope.selectedTypeId;
        }
        
        // 添加分页参数
        params.page = $scope.currentPage;
        params.pageSize = $scope.pageSize;
        
        // 调用后台接口获取图书列表
        // 注意：优先使用学生专用接口 /api/student/books
        // 如果不存在，使用通用的 /seeAllBook 接口
        apiService.get('/books', params).then(function(response) {
            var data = response.data || response;
            // 检查是否是分页数据
            if (data.list) {
                $scope.books = data.list;
                $scope.totalItems = data.total || 0;
            } else {
                $scope.books = data;
                $scope.totalItems = data.length || 0;
            }
            applyFilters();
            // 加载收藏和预约状态
            loadFavoriteAndReservationStatus();
            $scope.isLoading = false;
        }, function(error) {
            console.error('加载图书列表失败，尝试使用通用接口:', error);
            // 如果专用接口不存在，尝试使用管理员接口（直接调用，不使用 apiService）
            $http.get('/seeAllBook').then(function(response) {
                $scope.books = response.data || [];
                $scope.totalItems = $scope.books.length;
                applyFilters();
                // 加载收藏和预约状态
                loadFavoriteAndReservationStatus();
                $scope.isLoading = false;
            }, function(err) {
                $scope.isLoading = false;
                alert('加载图书列表失败: ' + (err.data || err.statusText || '未知错误'));
            });
        });
    }
    
    /**
     * 应用筛选条件
     */
    function applyFilters() {
        // 先筛选
        var filtered = $scope.books.filter(function(book) {
            // 分类筛选
            if ($scope.selectedTypeId && book.Sort_id != $scope.selectedTypeId) {
                return false;
            }
            
            // 关键词搜索（书名或作者）
            if ($scope.searchKeyword) {
                var keyword = $scope.searchKeyword.toLowerCase();
                var bookName = (book.Book_name || '').toLowerCase();
                var writer = (book.Writer || '').toLowerCase();
                if (bookName.indexOf(keyword) === -1 && writer.indexOf(keyword) === -1) {
                    return false;
                }
            }
            
            return true;
        });
        
        // 排序：按书名排序，确保布局连续整齐
        filtered.sort(function(a, b) {
            var nameA = (a.Book_name || '').toLowerCase();
            var nameB = (b.Book_name || '').toLowerCase();
            if (nameA < nameB) return -1;
            if (nameA > nameB) return 1;
            return 0;
        });
        
        $scope.filteredBooks = filtered;
    }
    
    /**
     * 搜索图书
     */
    $scope.searchBooks = function() {
        applyFilters();
    };
    
    /**
     * 分类筛选变化
     */
    $scope.onTypeChange = function() {
        applyFilters();
    };
    
    /**
     * 检查图书是否可借
     * @param {Object} book - 图书对象
     * @returns {Boolean} 是否可借
     */
    $scope.isBookAvailable = function(book) {
        return book && book.Current_num > 0;
    };
    
    /**
     * 借阅图书
     * @param {Object} book - 图书对象
     */
    $scope.borrowBook = function(book) {
        if (!book) {
            alert('图书信息错误');
            return;
        }
        
        if (!authService.isLoggedIn()) {
            alert('请先登录');
            $window.location.href = '/';
            return;
        }
        
        if (!$scope.isBookAvailable(book)) {
            alert('该图书暂无库存，无法借阅');
            return;
        }
        
        // 确认借阅
        if (!confirm('确定要借阅《' + book.Book_name + '》吗？')) {
            return;
        }
        
        var studentNum = $scope.currentUser.Student_num;
        
        // 调用借阅接口
        apiService.post('/borrow', {
            bookNum: book.Book_num,
            studentNum: studentNum
        }).then(function(response) {
            alert('借阅成功！');
            // 重新加载图书列表
            loadBooks();
        }, function(error) {
            alert('借阅失败: ' + (error.message || '未知错误'));
            console.error('借阅失败:', error);
        });
    };
    
    /**
     * 加载收藏和预约状态
     */
    function loadFavoriteAndReservationStatus() {
        if (!authService.isLoggedIn() || !$scope.currentUser) {
            return;
        }
        
        var studentNum = $scope.currentUser.Student_num;
        
        // 批量获取用户的预约列表
        apiService.get('/myReservations', {
            studentNum: studentNum
        }).then(function(response) {
            // apiService 已经处理了响应，response 就是 response.data
            if (response && response.success && response.data) {
                var reservations = response.data || [];
                // 标记已预约的图书
                reservations.forEach(function(reservation) {
                    if (reservation.Status === '等待中' || reservation.Status === '已通知') {
                        $scope.reservationStatus[reservation.Book_num] = true;
                        // 更新图书对象的预约状态
                        $scope.filteredBooks.forEach(function(book) {
                            if (book.Book_num === reservation.Book_num) {
                                book.isReserved = true;
                            }
                        });
                    }
                });
            }
        }).catch(function(err) {
            console.error('获取预约列表失败:', err);
        });
        
        // 检查所有图书的收藏状态
        $scope.filteredBooks.forEach(function(book) {
            // 检查是否已收藏
            apiService.get('/checkFavorite', {
                bookNum: book.Book_num,
                studentNum: studentNum
            }).then(function(response) {
                // apiService 已经处理了响应，response 就是 response.data
                if (response && response.success && response.data) {
                    book.isFavorite = response.data.isFavorite;
                    $scope.favoriteStatus[book.Book_num] = response.data.isFavorite;
                }
            }).catch(function(err) {
                console.error('检查收藏状态失败:', err);
            });
        });
    }
    
    /**
     * 预约图书
     * @param {Object} book - 图书对象
     */
    $scope.reserveBook = function(book) {
        if (!book) {
            alert('图书信息错误');
            return;
        }
        
        if (!authService.isLoggedIn()) {
            alert('请先登录');
            $window.location.href = '/';
            return;
        }
        
        if (book.isReserved) {
            alert('您已经预约了该图书');
            return;
        }
        
        if (book.Current_num > 0) {
            alert('该图书有库存，可以直接借阅');
            return;
        }
        
        // 确认预约
        if (!confirm('确定要预约《' + book.Book_name + '》吗？当图书可借时我们会通知您。')) {
            return;
        }
        
        var studentNum = $scope.currentUser.Student_num;
        
        // 调用预约接口
        apiService.post('/reserve', {
            bookNum: book.Book_num,
            studentNum: studentNum
        }).then(function(response) {
                // apiService 已经处理了响应，response 就是 response.data
                if (response && response.success) {
                    alert('预约成功！当图书可借时我们会通知您。');
                    // 更新预约状态
                    book.isReserved = true;
                    $scope.reservationStatus[book.Book_num] = true;
                    // 可以跳转到我的预约页面
                    if (confirm('预约成功！是否前往"我的预约"页面查看？')) {
                        $window.location.href = '#/reservations';
                    }
                } else {
                    alert(response.message || '预约失败');
                }
            }, function(error) {
            var errorMsg = '预约失败';
            if (error.data && error.data.message) {
                errorMsg = error.data.message;
            } else if (error.message) {
                errorMsg = error.message;
            }
            alert(errorMsg);
            console.error('预约失败:', error);
        });
    };
    
    /**
     * 收藏/取消收藏图书
     * @param {Object} book - 图书对象
     */
    $scope.toggleFavorite = function(book) {
        if (!book) {
            alert('图书信息错误');
            return;
        }
        
        if (!authService.isLoggedIn()) {
            alert('请先登录');
            $window.location.href = '/';
            return;
        }
        
        var studentNum = $scope.currentUser.Student_num;
        
        if (book.isFavorite) {
            // 取消收藏
            if (!confirm('确定要取消收藏《' + book.Book_name + '》吗？')) {
                return;
            }
            
            apiService.delete('/favorite/' + book.Book_num, {
                studentNum: studentNum
            }).then(function(response) {
                // apiService 已经处理了响应，response 就是 response.data
                if (response && response.success) {
                    book.isFavorite = false;
                    $scope.favoriteStatus[book.Book_num] = false;
                    alert('已取消收藏');
                } else {
                    alert(response.message || '取消收藏失败');
                }
            }).catch(function(error) {
                console.error('取消收藏失败:', error);
                alert('取消收藏失败');
            });
        } else {
            // 添加收藏
            apiService.post('/favorite', {
                bookNum: book.Book_num,
                studentNum: studentNum
            }).then(function(response) {
                // apiService 已经处理了响应，response 就是 response.data
                if (response && response.success) {
                    book.isFavorite = true;
                    $scope.favoriteStatus[book.Book_num] = true;
                    alert('收藏成功！');
                    // 可以跳转到我的收藏页面
                    if (confirm('收藏成功！是否前往"我的收藏"页面查看？')) {
                        $window.location.href = '#/favorites';
                    }
                } else {
                    alert(response.message || '收藏失败');
                }
            }).catch(function(error) {
                var errorMsg = '收藏失败';
                if (error.data && error.data.message) {
                    errorMsg = error.data.message;
                } else if (error.message) {
                    errorMsg = error.message;
                }
                alert(errorMsg);
                console.error('收藏失败:', error);
            });
        }
    };
    
    /**
     * 查看图书详情
     */
    $scope.viewDetail = function(bookNum) {
        $window.location.href = '#/book/' + bookNum;
    };
    
    /**
     * 分页变化
     */
    $scope.pageChanged = function() {
        loadBooks();
    };
    
    /**
     * 登出
     */
    $scope.logout = function(event) {
        // 阻止默认的链接行为
        if (event) {
            event.preventDefault();
        }
        
        if (confirm('确定要退出登录吗？')) {
            authService.logout();
            // 清除 $rootScope 中的用户信息
            $scope.currentUser = null;
            // 跳转到统一登录页面
            $window.location.href = '/';
        }
    };
    
    // 初始化：加载数据
    loadBookTypes();
    loadBooks();
}]);

