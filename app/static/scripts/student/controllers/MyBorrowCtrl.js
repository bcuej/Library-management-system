'use strict';

/**
 * 我的借阅控制器
 * 处理学生借阅记录查询和归还功能
 */
studentApp.controller('MyBorrowCtrl', ['$scope', '$location', '$window', 'apiService', 'authService', function($scope, $location, $window, apiService, authService) {
    
    // 初始化数据
    $scope.borrowList = [];      // 借阅记录列表
    $scope.isLoading = false;
    // 使用 $rootScope.currentUser（在 studentApp.js 中已设置）
    $scope.currentUser = authService.getCurrentUser();
    
    // 监听 $rootScope.currentUser 的变化
    $scope.$watch(function() {
        return $scope.$root.currentUser;
    }, function(newUser) {
        $scope.currentUser = newUser;
    }, true);
    
    /**
     * 加载我的借阅记录
     */
    function loadBorrowList() {
        if (!authService.isLoggedIn()) {
            $window.location.href = '/';
            return;
        }
        
        $scope.isLoading = true;
        var studentNum = $scope.currentUser.Student_num;
        
        // 调用后台接口获取借阅记录
        apiService.get('/myBorrow', {
            studentNum: studentNum
        }).then(function(response) {
            // apiService 已经处理了响应，response 就是 response.data
            if (response && response.success) {
                $scope.borrowList = response.data || [];
            } else {
                $scope.borrowList = [];
            }
            $scope.isLoading = false;
        }, function(error) {
            console.error('加载借阅记录失败:', error);
            $scope.isLoading = false;
            alert('加载借阅记录失败: ' + (error.message || '未知错误'));
        });
    }
    
    /**
     * 格式化日期
     * @param {String} dateStr - 日期字符串
     * @returns {String} 格式化后的日期
     */
    $scope.formatDate = function(dateStr) {
        if (!dateStr) return '-';
        var date = new Date(dateStr);
        return date.getFullYear() + '-' + 
               String(date.getMonth() + 1).padStart(2, '0') + '-' + 
               String(date.getDate()).padStart(2, '0');
    };
    
    /**
     * 检查是否逾期
     * @param {String} returnDate - 应还日期
     * @returns {Boolean} 是否逾期
     */
    $scope.isOverdue = function(returnDate) {
        if (!returnDate) return false;
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        var returnDateObj = new Date(returnDate);
        returnDateObj.setHours(0, 0, 0, 0);
        return returnDateObj < today;
    };
    
    /**
     * 归还图书
     * @param {Object} borrowRecord - 借阅记录对象
     */
    $scope.returnBook = function(borrowRecord) {
        if (!borrowRecord) {
            alert('借阅记录信息错误');
            return;
        }
        
        // 确认归还
        if (!confirm('确定要归还《' + (borrowRecord.Book_name || '') + '》吗？')) {
            return;
        }
        
        // 调用归还接口
        apiService.post('/return', {
            id: borrowRecord.Id,
            bookNum: borrowRecord.Book_num,
            studentNum: borrowRecord.Student_num
        }).then(function(response) {
            alert('归还成功！');
            // 重新加载借阅记录
            loadBorrowList();
        }, function(error) {
            alert('归还失败: ' + (error.message || '未知错误'));
            console.error('归还失败:', error);
        });
    };
    
    /**
     * 续借图书
     * @param {Object} borrowRecord - 借阅记录对象
     */
    $scope.renew = function(borrowRecord) {
        if (!borrowRecord) {
            alert('借阅记录信息错误');
            return;
        }
        
        // 检查是否可以续借
        if (borrowRecord.Renew_times >= 1) {
            alert('该图书已达到最大续借次数');
            return;
        }
        
        if ($scope.isOverdue(borrowRecord.return_date)) {
            alert('已逾期的图书不能续借');
            return;
        }
        
        // 确认续借
        if (!confirm('确定要续借《' + (borrowRecord.Book_name || '') + '》吗？续借期限为15天。')) {
            return;
        }
        
        // 调用续借接口
        apiService.post('/renew', {
            id: borrowRecord.Id,
            studentNum: borrowRecord.Student_num
        }).then(function(response) {
            // apiService 已经处理了响应，response 就是 response.data
            if (response && response.success) {
                var newReturnDate = response.data && response.data.newReturnDate ? response.data.newReturnDate : '未知';
                alert('续借成功！新的应还日期为：' + newReturnDate);
                // 重新加载借阅记录
                loadBorrowList();
            } else {
                alert(response.message || '续借失败');
            }
        }, function(error) {
            alert('续借失败: ' + (error.message || '未知错误'));
            console.error('续借失败:', error);
        });
    };
    
    /**
     * 检查是否可以续借
     */
    $scope.canRenew = function(borrowRecord) {
        if (!borrowRecord) return false;
        return borrowRecord.Renew_times < 1 && !$scope.isOverdue(borrowRecord.return_date);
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
    loadBorrowList();
}]);

