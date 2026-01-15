/**
 * 我的收藏控制器
 */
studentApp.controller('FavoritesCtrl', ['$scope', 'apiService', 'authService', '$window',
    function($scope, apiService, authService, $window) {
        var currentUser = authService.getCurrentUser();
        
        $scope.favorites = [];
        $scope.loading = true;
        
        // 获取收藏列表
        $scope.loadFavorites = function() {
            if (!currentUser) {
                $window.location.href = '/';
                return;
            }
            
            apiService.get('/favorites', {
                studentNum: currentUser.Student_num
            }).then(function(response) {
                // apiService 已经处理了响应，response 就是 response.data
                if (response && response.success) {
                    $scope.favorites = response.data || [];
                    $scope.loading = false;
                } else {
                    $scope.loading = false;
                    alert(response.message || '获取收藏列表失败');
                }
            }).catch(function(error) {
                console.error('获取收藏列表失败:', error);
                $scope.loading = false;
                alert('获取收藏列表失败');
            });
        };
        
        // 取消收藏
        $scope.removeFavorite = function(book) {
            if (confirm('确定要取消收藏《' + book.Book_name + '》吗？')) {
                apiService.delete('/favorite/' + book.Book_num, {
                    studentNum: currentUser.Student_num
                }).then(function(response) {
                    // apiService 已经处理了响应，response 就是 response.data
                    if (response && response.success) {
                        alert('已取消收藏');
                        $scope.loadFavorites(); // 刷新列表
                    } else {
                        alert(response.message || '取消收藏失败');
                    }
                }).catch(function(error) {
                    console.error('取消收藏失败:', error);
                    alert('取消收藏失败');
                });
            }
        };
        
        // 查看图书详情
        $scope.viewDetail = function(bookNum) {
            $window.location.href = '#/book/' + bookNum;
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
        $scope.loadFavorites();
    }
]);

