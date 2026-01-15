'use strict';

/**
 * 学生前台 AngularJS 应用主文件
 * 使用 ngRoute 进行路由管理
 */
var studentApp = angular.module('studentApp', ['ngRoute']);

/**
 * 配置路由
 * 使用 AngularJS 原生的 ngRoute 模块
 */
studentApp.config(['$routeProvider', '$locationProvider', function($routeProvider, $locationProvider) {
    // 启用 HTML5 模式（可选，如果需要去掉 # 号）
    // $locationProvider.html5Mode(true);
    
    $routeProvider
        // 图书列表页面
        .when('/books', {
            templateUrl: '/tpl/student/bookList.html',
            controller: 'BookListCtrl',
            // 需要登录才能访问
            resolve: {
                checkAuth: ['authService', '$window', function(authService, $window) {
                    if (!authService.isLoggedIn()) {
                        // 未登录，跳转到统一登录页面
                        $window.location.href = '/';
                    }
                }]
            }
        })
        // 我的借阅页面
        .when('/myBorrow', {
            templateUrl: '/tpl/student/myBorrow.html',
            controller: 'MyBorrowCtrl',
            // 需要登录才能访问
            resolve: {
                checkAuth: ['authService', '$window', function(authService, $window) {
                    if (!authService.isLoggedIn()) {
                        // 未登录，跳转到统一登录页面
                        $window.location.href = '/';
                    }
                }]
            }
        })
        // 个人信息页面
        .when('/profile', {
            templateUrl: '/tpl/student/profile.html',
            controller: 'ProfileCtrl',
            // 需要登录才能访问
            resolve: {
                checkAuth: ['authService', '$window', function(authService, $window) {
                    if (!authService.isLoggedIn()) {
                        // 未登录，跳转到统一登录页面
                        $window.location.href = '/';
                    }
                }]
            }
        })
        // 图书详情页面
        .when('/book/:id', {
            templateUrl: '/tpl/student/bookDetail.html',
            controller: 'BookDetailCtrl',
            resolve: {
                checkAuth: ['authService', '$window', function(authService, $window) {
                    if (!authService.isLoggedIn()) {
                        $window.location.href = '/';
                    }
                }]
            }
        })
        // 我的收藏页面
        .when('/favorites', {
            templateUrl: '/tpl/student/favorites.html',
            controller: 'FavoritesCtrl',
            resolve: {
                checkAuth: ['authService', '$window', function(authService, $window) {
                    if (!authService.isLoggedIn()) {
                        $window.location.href = '/';
                    }
                }]
            }
        })
        // 我的预约页面
        .when('/reservations', {
            templateUrl: '/tpl/student/reservations.html',
            controller: 'ReservationsCtrl',
            resolve: {
                checkAuth: ['authService', '$window', function(authService, $window) {
                    if (!authService.isLoggedIn()) {
                        $window.location.href = '/';
                    }
                }]
            }
        })
        // 消息通知页面
        .when('/notifications', {
            templateUrl: '/tpl/student/notifications.html',
            controller: 'NotificationsCtrl',
            resolve: {
                checkAuth: ['authService', '$window', function(authService, $window) {
                    if (!authService.isLoggedIn()) {
                        $window.location.href = '/';
                    }
                }]
            }
        })
        // 高级搜索页面
        .when('/search', {
            templateUrl: '/tpl/student/advancedSearch.html',
            controller: 'AdvancedSearchCtrl',
            resolve: {
                checkAuth: ['authService', '$window', function(authService, $window) {
                    if (!authService.isLoggedIn()) {
                        $window.location.href = '/';
                    }
                }]
            }
        })
        // 默认重定向到图书列表（如果已登录）
        .otherwise({
            redirectTo: '/books'
        });
}]);

/**
 * 全局运行配置
 * 在应用启动时执行
 */
studentApp.run(['$rootScope', '$location', '$window', 'authService', function($rootScope, $location, $window, authService) {
    // 监听路由变化，进行登录状态检查
    $rootScope.$on('$routeChangeStart', function(event, next, current) {
        // 如果访问需要登录的页面但未登录，跳转到统一登录页面
        if (next.$$route) {
            if (!authService.isLoggedIn()) {
                // 使用 window.location.href 跳转到统一登录页面
                $window.location.href = '/';
                event.preventDefault();
            }
        }
    });
    
    // 将当前用户信息挂载到 $rootScope，方便全局访问
    $rootScope.currentUser = authService.getCurrentUser();
    
    // 监听用户信息变化
    $rootScope.$watch(function() {
        return authService.getCurrentUser();
    }, function(newUser) {
        $rootScope.currentUser = newUser;
        // 触发 digest 循环，确保视图更新
        if (!$rootScope.$$phase) {
            $rootScope.$apply();
        }
    }, true);
    
    // 提供全局退出登录方法
    $rootScope.logout = function(event) {
        if (event) {
            event.preventDefault();
        }
        if (confirm('确定要退出登录吗？')) {
            authService.logout();
            $rootScope.currentUser = null;
            // 跳转到统一登录页面
            $window.location.href = '/';
        }
    };
}]);

/**
 * 学生布局控制器
 */
studentApp.controller('StudentLayoutCtrl', ['$scope', '$rootScope', 'authService', function($scope, $rootScope, authService) {
    // 获取当前用户信息
    $scope.currentUser = $rootScope.currentUser || authService.getCurrentUser();
    
    // 监听用户信息变化
    $scope.$watch(function() {
        return $rootScope.currentUser;
    }, function(newUser) {
        $scope.currentUser = newUser;
    }, true);
    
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
