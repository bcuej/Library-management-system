/**
 * 图书详情控制器
 */
studentApp.controller('BookDetailCtrl', ['$scope', '$routeParams', '$http', 'apiService', 'authService', '$window',
    function($scope, $routeParams, $http, apiService, authService, $window) {
        var bookId = $routeParams.id;
        var currentUser = authService.getCurrentUser();
        
        $scope.book = null;
        $scope.isFavorite = false;
        $scope.loading = true;
        
        // 获取图书详情
        $scope.loadBookDetail = function() {
            apiService.get('/book/' + bookId)
                .then(function(response) {
                    if (response.data.success) {
                        $scope.book = response.data.data;
                        $scope.loading = false;
                        
                        // 检查是否已收藏
                        if (currentUser) {
                            apiService.get('/checkFavorite', {
                                params: {
                                    bookNum: bookId,
                                    studentNum: currentUser.Student_num
                                }
                            }).then(function(res) {
                                if (res.data.success) {
                                    $scope.isFavorite = res.data.data.isFavorite;
                                }
                            });
                        }
                    }
                })
                .catch(function(error) {
                    console.error('获取图书详情失败:', error);
                    $scope.loading = false;
                    alert('获取图书详情失败');
                });
        };
        
        // 借阅图书
        $scope.borrow = function() {
            if (!currentUser) {
                alert('请先登录');
                return;
            }
            
            if ($scope.book.Current_num <= 0) {
                alert('该图书暂无库存，无法借阅');
                return;
            }
            
            if (confirm('确定要借阅《' + $scope.book.Book_name + '》吗？')) {
                apiService.post('/borrow', {
                    bookNum: $scope.book.Book_num,
                    studentNum: currentUser.Student_num
                }).then(function(response) {
                    if (response.data.success) {
                        alert('借阅成功');
                        $scope.loadBookDetail(); // 刷新数据
                    } else {
                        alert(response.data.message || '借阅失败');
                    }
                }).catch(function(error) {
                    console.error('借阅失败:', error);
                    alert('借阅失败');
                });
            }
        };
        
        // 预约图书
        $scope.reserve = function() {
            if (!currentUser) {
                alert('请先登录');
                return;
            }
            
            if ($scope.book.Current_num > 0) {
                alert('该图书有库存，可以直接借阅');
                return;
            }
            
            if (confirm('确定要预约《' + $scope.book.Book_name + '》吗？')) {
                apiService.post('/reserve', {
                    bookNum: $scope.book.Book_num,
                    studentNum: currentUser.Student_num
                }).then(function(response) {
                    if (response.data.success) {
                        alert('预约成功');
                    } else {
                        alert(response.data.message || '预约失败');
                    }
                }).catch(function(error) {
                    console.error('预约失败:', error);
                    alert('预约失败');
                });
            }
        };
        
        // 收藏/取消收藏
        $scope.toggleFavorite = function() {
            if (!currentUser) {
                alert('请先登录');
                return;
            }
            
            if ($scope.isFavorite) {
                // 取消收藏
                apiService.delete('/favorite/' + bookId, {
                    data: {
                        studentNum: currentUser.Student_num
                    }
                }).then(function(response) {
                    if (response.data.success) {
                        $scope.isFavorite = false;
                        alert('已取消收藏');
                    }
                }).catch(function(error) {
                    console.error('取消收藏失败:', error);
                    alert('取消收藏失败');
                });
            } else {
                // 添加收藏
                apiService.post('/favorite', {
                    bookNum: bookId,
                    studentNum: currentUser.Student_num
                }).then(function(response) {
                    if (response.data.success) {
                        $scope.isFavorite = true;
                        alert('收藏成功');
                    } else {
                        alert(response.data.message || '收藏失败');
                    }
                }).catch(function(error) {
                    console.error('收藏失败:', error);
                    alert('收藏失败');
                });
            }
        };
        
        // 退出登录
        $scope.logout = function(event) {
            if (event) {
                event.preventDefault();
            }
            if (confirm('确定要退出登录吗？')) {
                authService.logout();
                $window.location.href = '/';
            }
        };
        
        // 初始化
        $scope.loadBookDetail();
    }
]);

