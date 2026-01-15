'use strict';

/**
 * 统一登录控制器
 * 处理管理员和学生的登录逻辑
 */
unifiedLoginApp.controller('UnifiedLoginCtrl', ['$scope', '$http', '$window', function($scope, $http, $window) {
    
    // 初始化
    $scope.userType = '';        // 用户类型：'admin' 或 'student'
    $scope.username = '';         // 用户名或学号
    $scope.password = '';         // 密码
    $scope.isLoading = false;     // 是否正在加载
    $scope.errorMessage = '';     // 错误信息
    
    /**
     * 选择用户类型
     * @param {String} type - 用户类型：'admin' 或 'student'
     */
    $scope.selectUserType = function(type) {
        $scope.userType = type;
        $scope.clearError();
        // 清空输入框
        $scope.username = '';
        $scope.password = '';
    };
    
    /**
     * 清除错误信息
     */
    $scope.clearError = function() {
        $scope.errorMessage = '';
    };
    
    /**
     * 提交登录表单
     * @param {Boolean} isValid - 表单验证是否通过
     */
    $scope.submitLogin = function(isValid) {
        if (!isValid) {
            $scope.errorMessage = '请填写完整的登录信息';
            return;
        }
        
        if (!$scope.userType) {
            $scope.errorMessage = '请选择登录身份';
            return;
        }
        
        $scope.isLoading = true;
        $scope.errorMessage = '';
        
        if ($scope.userType === 'admin') {
            // 管理员登录
            adminLogin();
        } else if ($scope.userType === 'student') {
            // 学生登录
            studentLogin();
        }
    };
    
    /**
     * 管理员登录
     */
    function adminLogin() {
        // 使用表单提交方式（与原有管理员登录保持一致）
        var form = document.createElement('form');
        form.method = 'POST';
        form.action = '/loginData';
        
        var inputUsername = document.createElement('input');
        inputUsername.type = 'hidden';
        inputUsername.name = 'inputUsername';
        inputUsername.value = $scope.username;
        form.appendChild(inputUsername);
        
        var inputPassword = document.createElement('input');
        inputPassword.type = 'hidden';
        inputPassword.name = 'inputPassword';
        inputPassword.value = $scope.password;
        form.appendChild(inputPassword);
        
        document.body.appendChild(form);
        form.submit();
    }
    
    /**
     * 学生登录
     */
    function studentLogin() {
        // 使用 Ajax 方式调用学生登录接口
        $http({
            method: 'POST',
            url: '/api/student/login',
            headers: {
                'Content-Type': 'application/json'
            },
            data: {
                studentNum: $scope.username,
                password: $scope.password
            }
        }).then(function(response) {
            // 登录成功
            $scope.isLoading = false;
            console.log('学生登录成功:', response);
            
            // 保存用户信息到 localStorage
            if (response.data && response.data.data && response.data.data.student) {
                localStorage.setItem('student_user', JSON.stringify(response.data.data.student));
            }
            
            // 跳转到学生前台
            $window.location.href = '/student#/books';
        }, function(error) {
            // 登录失败
            $scope.isLoading = false;
            var errorMsg = '登录失败，请检查账号和密码';
            if (error.data && error.data.message) {
                errorMsg = error.data.message;
            } else if (error.status === 404) {
                errorMsg = '登录接口不存在，请检查后台配置';
            }
            $scope.errorMessage = errorMsg;
            console.error('学生登录失败:', error);
        });
    }
}]);

