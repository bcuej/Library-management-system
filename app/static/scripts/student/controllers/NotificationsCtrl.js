/**
 * 消息通知控制器
 */
studentApp.controller('NotificationsCtrl', ['$scope', 'apiService', 'authService', '$window',
    function($scope, apiService, authService, $window) {
        var currentUser = authService.getCurrentUser();
        
        $scope.notifications = [];
        $scope.loading = true;
        $scope.unreadCount = 0;
        
        // 获取通知列表
        $scope.loadNotifications = function() {
            if (!currentUser) {
                $window.location.href = '/';
                return;
            }
            
            apiService.get('/notifications', {
                studentNum: currentUser.Student_num
            }).then(function(response) {
                // apiService 已经处理了响应，response 就是 response.data
                if (response && response.success) {
                    $scope.notifications = response.data || [];
                    $scope.loading = false;
                } else {
                    $scope.loading = false;
                    alert(response.message || '获取通知列表失败');
                }
            }).catch(function(error) {
                console.error('获取通知列表失败:', error);
                $scope.loading = false;
                alert('获取通知列表失败');
            });
            
            // 获取未读数量
            $scope.loadUnreadCount();
        };
        
        // 获取未读数量
        $scope.loadUnreadCount = function() {
            apiService.get('/unreadCount', {
                studentNum: currentUser.Student_num
            }).then(function(response) {
                // apiService 已经处理了响应，response 就是 response.data
                if (response && response.success && response.data) {
                    $scope.unreadCount = response.data.count || 0;
                }
            });
        };
        
        // 显示通知详情弹窗
        $scope.showNotificationDetail = function(notification) {
            $scope.selectedNotification = notification;
            // 使用 jQuery 显示 Bootstrap Modal
            $('#notificationDetailModal').modal('show');
        };
        
        // 标记为已读并关闭弹窗
        $scope.markAsReadAndClose = function(notification) {
            if (!notification || notification.Is_read) {
                return;
            }
            
            apiService.put('/notification/' + notification.Notification_id + '/read')
                .then(function(response) {
                    // apiService 已经处理了响应，response 就是 response.data
                    if (response && response.success) {
                        notification.Is_read = 1;
                        $scope.loadUnreadCount();
                    }
                })
                .catch(function(error) {
                    console.error('标记已读失败:', error);
                });
        };
        
        // 标记为已读（保留原有方法，用于其他场景）
        $scope.markAsRead = function(notification) {
            if (notification.Is_read) {
                return;
            }
            
            apiService.put('/notification/' + notification.Notification_id + '/read')
                .then(function(response) {
                    // apiService 已经处理了响应，response 就是 response.data
                    if (response && response.success) {
                        notification.Is_read = 1;
                        $scope.loadUnreadCount();
                    }
                })
                .catch(function(error) {
                    console.error('标记已读失败:', error);
                });
        };
        
        // 格式化日期
        $scope.formatDate = function(dateStr) {
            if (!dateStr) return '';
            var date = new Date(dateStr);
            return date.getFullYear() + '-' + 
                   String(date.getMonth() + 1).padStart(2, '0') + '-' + 
                   String(date.getDate()).padStart(2, '0') + ' ' +
                   String(date.getHours()).padStart(2, '0') + ':' +
                   String(date.getMinutes()).padStart(2, '0');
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
        $scope.loadNotifications();
    }
]);

