/**
 * 我的预约控制器
 */
studentApp.controller('ReservationsCtrl', ['$scope', 'apiService', 'authService', '$window',
    function($scope, apiService, authService, $window) {
        var currentUser = authService.getCurrentUser();
        
        $scope.reservations = [];
        $scope.loading = true;
        
        // 获取预约列表
        $scope.loadReservations = function() {
            if (!currentUser) {
                $window.location.href = '/';
                return;
            }
            
            apiService.get('/myReservations', {
                studentNum: currentUser.Student_num
            }).then(function(response) {
                // apiService 已经处理了响应，response 就是 response.data
                if (response && response.success) {
                    $scope.reservations = response.data || [];
                    $scope.loading = false;
                } else {
                    $scope.loading = false;
                    alert(response.message || '获取预约列表失败');
                }
            }).catch(function(error) {
                console.error('获取预约列表失败:', error);
                $scope.loading = false;
                alert('获取预约列表失败');
            });
        };
        
        // 取消预约
        $scope.cancelReservation = function(reservation) {
            if (confirm('确定要取消预约《' + reservation.Book_name + '》吗？')) {
                apiService.delete('/reservation/' + reservation.Reservation_id, {
                    studentNum: currentUser.Student_num
                }).then(function(response) {
                    // apiService 已经处理了响应，response 就是 response.data
                    if (response && response.success) {
                        alert('已取消预约');
                        $scope.loadReservations(); // 刷新列表
                    } else {
                        alert(response.message || '取消预约失败');
                    }
                }).catch(function(error) {
                    console.error('取消预约失败:', error);
                    alert('取消预约失败');
                });
            }
        };
        
        // 查看图书详情
        $scope.viewDetail = function(bookNum) {
            $window.location.href = '#/book/' + bookNum;
        };
        
        // 格式化日期
        $scope.formatDate = function(dateStr) {
            if (!dateStr) return '';
            var date = new Date(dateStr);
            return date.getFullYear() + '-' + 
                   String(date.getMonth() + 1).padStart(2, '0') + '-' + 
                   String(date.getDate()).padStart(2, '0');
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
        $scope.loadReservations();
    }
]);

