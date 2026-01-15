'use strict';

/**
 * 学生布局控制器
 */
studentApp.controller('StudentLayoutCtrl', ['$scope', '$rootScope', '$location', '$route', 'authService', function($scope, $rootScope, $location, $route, authService) {
    // 获取当前用户信息
    $scope.currentUser = $rootScope.currentUser || authService.getCurrentUser();
    
    // 更新当前路径的函数
    function updateCurrentPath() {
        var path = $location.path();
        // 处理路径，确保格式正确（去掉开头的斜杠或#）
        if (path) {
            $scope.currentPath = path;
        } else {
            $scope.currentPath = '/books'; // 默认路径
        }
    }
    
    // 初始化当前路径
    updateCurrentPath();
    
    // 监听用户信息变化
    $scope.$watch(function() {
        return $rootScope.currentUser;
    }, function(newUser) {
        $scope.currentUser = newUser;
    }, true);
    
    // 监听路由变化，用于高亮当前菜单项
    $scope.$watch(function() {
        return $location.path();
    }, function(newPath, oldPath) {
        if (newPath !== oldPath) {
            updateCurrentPath();
        }
    });
    
    // 监听路由变化事件（确保路由加载完成后更新）
    $rootScope.$on('$routeChangeSuccess', function(event, current, previous) {
        updateCurrentPath();
    });
    
    // 监听路由开始变化事件
    $rootScope.$on('$routeChangeStart', function(event, next, current) {
        // 路由开始变化时也可以更新路径
        if (next && next.$$route) {
            // 提前更新路径以便菜单高亮能及时响应
        }
    });
    
    // 提供检查路径匹配的方法
    $scope.isActive = function(path) {
        if (!path) return false;
        var current = $scope.currentPath || $location.path();
        
        // 处理图书查询页面（包括详情页）
        if (path === '/books') {
            return current === '/books' || (current && current.indexOf('/book/') === 0);
        }
        
        // 精确匹配其他路径
        return current === path;
    };
    
    // 退出登录方法
    $scope.logout = function(event) {
        if (event) {
            event.preventDefault();
        }
        if (confirm('确定要退出登录吗？')) {
            authService.logout();
            $scope.currentUser = null;
            $rootScope.currentUser = null;
            window.location.href = '/';
        }
    };
}]);
