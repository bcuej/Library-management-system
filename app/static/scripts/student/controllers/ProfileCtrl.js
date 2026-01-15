'use strict';

/**
 * 个人信息控制器
 * 处理学生个人信息查看和修改
 */
studentApp.controller('ProfileCtrl', ['$scope', '$location', '$window', 'apiService', 'authService', function($scope, $location, $window, apiService, authService) {
    
    // 初始化数据
    // 使用 $rootScope.currentUser（在 studentApp.js 中已设置）
    $scope.currentUser = authService.getCurrentUser();
    $scope.userInfo = angular.copy($scope.currentUser) || {};
    
    // 监听 $rootScope.currentUser 的变化
    $scope.$watch(function() {
        return $scope.$root.currentUser;
    }, function(newUser) {
        $scope.currentUser = newUser;
        if (newUser) {
            $scope.userInfo = angular.copy(newUser);
        }
    }, true);
    $scope.isLoading = false;
    $scope.isEditing = false;
    $scope.isChangingPassword = false;
    
    // 密码修改相关数据（使用独立的变量，避免与表单对象冲突）
    $scope.passwordData = {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    };
    
    /**
     * 加载用户详细信息
     */
    function loadUserInfo() {
        if (!authService.isLoggedIn()) {
            $window.location.href = '/';
            return;
        }
        
        $scope.isLoading = true;
        var studentNum = $scope.currentUser.Student_num;
        
        // 调用后台接口获取用户详细信息
        apiService.get('/profile', {
            studentNum: studentNum
        }).then(function(response) {
            $scope.userInfo = response.data || response || $scope.currentUser;
            $scope.isLoading = false;
        }, function(error) {
            console.error('加载用户信息失败:', error);
            $scope.isLoading = false;
            // 如果接口不存在，使用当前登录用户信息
            $scope.userInfo = $scope.currentUser;
        });
    }
    
    /**
     * 开始编辑
     */
    $scope.startEdit = function() {
        $scope.isEditing = true;
        $scope.editedInfo = angular.copy($scope.userInfo);
    };
    
    /**
     * 取消编辑
     */
    $scope.cancelEdit = function() {
        $scope.isEditing = false;
        $scope.editedInfo = {};
    };
    
    /**
     * 保存个人信息修改
     */
    $scope.saveProfile = function() {
        if (!$scope.editedInfo) {
            return;
        }
        
        $scope.isLoading = true;
        
        // 调用后台接口更新个人信息
        apiService.put('/profile', {
            studentNum: $scope.currentUser.Student_num,
            telephone: $scope.editedInfo.Telephone,
            email: $scope.editedInfo.Email
        }).then(function(response) {
            console.log('个人信息修改成功响应:', response);
            // 更新成功，更新本地用户信息
            angular.extend($scope.userInfo, $scope.editedInfo);
            authService.updateUser($scope.userInfo);
            $scope.currentUser = authService.getCurrentUser();
            $scope.isEditing = false;
            $scope.isLoading = false;
            // 成功提示弹窗
            alert('✅ 个人信息修改成功！');
        }, function(error) {
            console.error('个人信息修改失败:', error);
            $scope.isLoading = false;
            var errorMsg = '修改失败';
            if (error && error.message) {
                errorMsg = error.message;
            } else if (error && error.data && error.data.message) {
                errorMsg = error.data.message;
            }
            alert('❌ ' + errorMsg);
        });
    };
    
    /**
     * 开始修改密码
     */
    $scope.startChangePassword = function() {
        $scope.isChangingPassword = true;
        $scope.passwordData = {
            oldPassword: '',
            newPassword: '',
            confirmPassword: ''
        };
        // 重置表单验证状态（如果表单对象存在）
        if ($scope.passwordForm) {
            if (typeof $scope.passwordForm.$setPristine === 'function') {
                $scope.passwordForm.$setPristine();
            }
            if (typeof $scope.passwordForm.$setUntouched === 'function') {
                $scope.passwordForm.$setUntouched();
            }
        }
    };
    
    /**
     * 取消修改密码
     */
    $scope.cancelChangePassword = function() {
        $scope.isChangingPassword = false;
        $scope.passwordData = {
            oldPassword: '',
            newPassword: '',
            confirmPassword: ''
        };
        // 重置表单验证状态（如果表单对象存在）
        if ($scope.passwordForm) {
            if (typeof $scope.passwordForm.$setPristine === 'function') {
                $scope.passwordForm.$setPristine();
            }
            if (typeof $scope.passwordForm.$setUntouched === 'function') {
                $scope.passwordForm.$setUntouched();
            }
        }
    };
    
    /**
     * 保存密码修改
     * @param {Boolean} isValid - 表单验证是否通过
     */
    $scope.savePassword = function(isValid, event) {
        // 阻止表单默认提交行为
        if (event) {
            event.preventDefault();
        }
        
        console.log('=== savePassword 被调用 ===');
        console.log('表单验证状态 isValid:', isValid);
        console.log('原密码:', $scope.passwordData.oldPassword ? '*** (' + $scope.passwordData.oldPassword.length + '位)' : '空');
        console.log('新密码:', $scope.passwordData.newPassword ? '*** (' + $scope.passwordData.newPassword.length + '位)' : '空');
        console.log('确认密码:', $scope.passwordData.confirmPassword ? '*** (' + $scope.passwordData.confirmPassword.length + '位)' : '空');
        console.log('passwordData 对象:', $scope.passwordData);
        
        // 参数验证 - 使用 passwordData 而不是 passwordForm
        if (!$scope.passwordData || !$scope.passwordData.oldPassword || !$scope.passwordData.newPassword || !$scope.passwordData.confirmPassword) {
            console.error('参数验证失败:', {
                hasPasswordData: !!$scope.passwordData,
                hasOldPassword: !!$scope.passwordData && !!$scope.passwordData.oldPassword,
                hasNewPassword: !!$scope.passwordData && !!$scope.passwordData.newPassword,
                hasConfirmPassword: !!$scope.passwordData && !!$scope.passwordData.confirmPassword
            });
            alert('❌ 请填写完整的密码信息');
            return;
        }
        
        // 验证新密码长度
        if (!$scope.passwordData.newPassword || $scope.passwordData.newPassword.length < 6) {
            alert('❌ 新密码长度至少为6位');
            return;
        }
        
        // 验证确认密码长度
        if (!$scope.passwordData.confirmPassword || $scope.passwordData.confirmPassword.length < 6) {
            alert('❌ 确认密码长度至少为6位');
            return;
        }
        
        // 验证两次密码是否一致
        if ($scope.passwordData.newPassword !== $scope.passwordData.confirmPassword) {
            alert('❌ 两次输入的密码不一致');
            return;
        }
        
        // 验证新密码不能和原密码相同
        if ($scope.passwordData.newPassword === $scope.passwordData.oldPassword) {
            alert('❌ 新密码不能和原密码相同');
            return;
        }
        
        $scope.isLoading = true;
        
        // 调用后台接口修改密码
        apiService.put('/changePassword', {
            studentNum: $scope.currentUser.Student_num,
            oldPassword: $scope.passwordData.oldPassword,
            newPassword: $scope.passwordData.newPassword
        }).then(function(response) {
            console.log('密码修改成功响应:', response);
            $scope.isLoading = false;
            $scope.isChangingPassword = false;
            $scope.passwordData = {
                oldPassword: '',
                newPassword: '',
                confirmPassword: ''
            };
            // 重置表单验证状态
            if ($scope.passwordForm) {
                if (typeof $scope.passwordForm.$setPristine === 'function') {
                    $scope.passwordForm.$setPristine();
                }
                if (typeof $scope.passwordForm.$setUntouched === 'function') {
                    $scope.passwordForm.$setUntouched();
                }
            }
            alert('✅ 密码修改成功！');
        }, function(error) {
            console.error('密码修改失败:', error);
            $scope.isLoading = false;
            var errorMsg = '密码修改失败';
            if (error && error.message) {
                errorMsg = error.message;
            } else if (error && error.data && error.data.message) {
                errorMsg = error.data.message;
            }
            alert('❌ ' + errorMsg);
        });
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
    loadUserInfo();
}]);

