'use strict';

/**
 * 认证服务 - 处理用户登录、登出和状态管理
 * 使用 localStorage 存储用户信息
 */
studentApp.factory('authService', ['apiService', '$q', function(apiService, $q) {
    
    // localStorage 键名
    var STORAGE_KEY = 'student_user';
    
    /**
     * 获取当前登录用户
     * @returns {Object|null} 用户信息对象或 null
     */
    function getCurrentUser() {
        var userStr = localStorage.getItem(STORAGE_KEY);
        if (userStr) {
            try {
                return JSON.parse(userStr);
            } catch (e) {
                console.error('解析用户信息失败:', e);
                return null;
            }
        }
        return null;
    }
    
    /**
     * 保存用户信息到 localStorage
     * @param {Object} user - 用户信息对象
     */
    function saveUser(user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    }
    
    /**
     * 清除用户信息
     */
    function clearUser() {
        localStorage.removeItem(STORAGE_KEY);
    }
    
    return {
        /**
         * 学生登录
         * @param {String} studentNum - 学号
         * @param {String} password - 密码
         * @returns {Promise} 返回 Promise 对象
         */
        login: function(studentNum, password) {
            var deferred = $q.defer();
            
            apiService.post('/login', {
                studentNum: studentNum,
                password: password
            }).then(function(response) {
                // 登录成功，保存用户信息
                if (response.data && response.data.student) {
                    saveUser(response.data.student);
                    deferred.resolve(response);
                } else {
                    deferred.reject({
                        message: '登录失败：未返回用户信息'
                    });
                }
            }, function(error) {
                deferred.reject(error);
            });
            
            return deferred.promise;
        },
        
        /**
         * 登出
         */
        logout: function() {
            clearUser();
        },
        
        /**
         * 检查是否已登录
         * @returns {Boolean} 是否已登录
         */
        isLoggedIn: function() {
            return getCurrentUser() !== null;
        },
        
        /**
         * 获取当前登录用户
         * @returns {Object|null} 用户信息对象或 null
         */
        getCurrentUser: getCurrentUser,
        
        /**
         * 更新用户信息（用于修改个人信息后）
         * @param {Object} user - 更新后的用户信息
         */
        updateUser: function(user) {
            saveUser(user);
        }
    };
}]);

