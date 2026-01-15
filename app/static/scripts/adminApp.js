'use strict';

//管理系统模块，admin。声明依赖
var adminApp = angular.module('adminApp', ['ngAnimate', 'ui.router', 'ngGrid']);

/**
 * 由于整个应用都会和路由打交道，所以这里把$state和$stateParams这两个对象放到$rootScope上，方便其它地方引用和注入。
 * 这里的run方法只会在angular启动的时候运行一次
 */
adminApp.run(function($rootScope, $state, $stateParams) {
    $rootScope.$state = $state;
    $rootScope.$stateParams = $stateParams;
});

/**
 * 配置路由
 * 注意这里采用的是ui-router这个路由，而不是ng原生的路由
 * ng原生的路由不能支持嵌套视图，所以这里必须使用ui-router
 * *****************注意这里的路径配置*****************
 * 执行这里的时候，indexAdmin页面已经载入，所以这里没写
 */
adminApp.config(function($stateProvider, $urlRouterProvider) { //设置路由
    $stateProvider
        .state('admin', {
            url: '/admin',
            views: {
                //顶层部分
                '': {
                    templateUrl: '/tpl/indexAdmin.html',
                    // controller: 'adminCtrl'
                },
                //左侧导航部分
                'navSideBar@admin': { //footer部分
                    templateUrl: '/tpl/navSideBar.html',
                    controller: 'navCtrl'
                }
            }
        })
        //设置子路由添加类别，这里开始配置右下方主要内容部分
        .state('admin.addType', {
            url: '/addType',
            templateUrl: '/tpl/addBookType.html',
            controller: 'addBookType'
        })
        //设置子路由查看全部类别
        .state('admin.seeAllType', {
            url: '/seeAllType',
            templateUrl: '/tpl/seeAllType.html',
            controller: 'seeAllType'
        })
        //添加书籍
        .state('admin.addBook', {
            url: '/addBook',
            templateUrl: '/tpl/addBook.html',
            controller: 'addBook'
        })
        //添加书籍
        .state('admin.seeAllBook', {
            url: '/seeAllBook',
            templateUrl: '/tpl/seeAllBook.html',
            controller: 'seeAllBook'
        })
        //添加管理员
        .state('admin.addAdmin',{
            url: '/addAdmin',
            templateUrl: '/tpl/addAdmin.html',
            controller: 'addAdmin'
        })
        //添加管理员
        .state('admin.manageAccount',{
            url: '/manageAccount',
            templateUrl: '/tpl/manageAccount.html',
            controller: 'manageAccount'
        })
        //查看所有借阅记录（支持筛选参数：bookNum-图书编号，studentNum-学号）
        .state('admin.seeAllBorrow', {
            url: '/seeAllBorrow?bookNum&studentNum',
            templateUrl: '/tpl/seeAllBorrow.html',
            controller: 'seeAllBorrow'
        })
        //学生管理
        .state('admin.studentManage', {
            url: '/studentManage',
            templateUrl: '/tpl/studentManage.html',
            controller: 'studentManageCtrl'
        })
        //预约管理
        .state('admin.reservationManage', {
            url: '/reservationManage',
            templateUrl: '/tpl/reservationManage.html',
            controller: 'reservationManageCtrl'
        })
        //公告管理
        .state('admin.announcementManage', {
            url: '/announcementManage',
            templateUrl: '/tpl/announcementManage.html',
            controller: 'announcementManageCtrl'
        })
        //统计页面
        .state('admin.statistics', {
            url: '/statistics',
            templateUrl: '/tpl/statistics.html',
            controller: 'statisticsCtrl'
        })
        //仪表盘
        .state('admin.dashboard', {
            url: '/dashboard',
            templateUrl: '/tpl/dashboard.html',
            controller: 'dashboardCtrl'
        })
        ;

    $urlRouterProvider.otherwise('/admin/dashboard'); //设置默认跳转到仪表盘
});
