'use strict';

/**
 * API Service - 统一封装 Ajax 请求
 * 提供统一的接口调用方法，处理请求和响应
 */
studentApp.factory('apiService', ['$http', '$q', function($http, $q) {
    
    // API 基础路径
    var API_BASE = '/api/student';
    
    /**
     * 通用请求方法
     * @param {String} method - HTTP 方法 (GET, POST, PUT, DELETE)
     * @param {String} url - 请求 URL
     * @param {Object} data - 请求数据
     * @param {Object} config - 额外配置
     * @returns {Promise} 返回 Promise 对象
     */
    function request(method, url, data, config) {
        var deferred = $q.defer();
        var defaultConfig = {
            method: method,
            url: API_BASE + url,
            headers: {
                'Content-Type': 'application/json'
            }
        };
        
        // 根据请求方法设置数据
        if (method === 'GET') {
            defaultConfig.params = data;
        } else if (method === 'DELETE') {
            // DELETE 请求：如果有 config.params，则 data 作为请求体，否则 data 作为查询参数
            if (config && config.params) {
                defaultConfig.data = data;
                defaultConfig.params = config.params;
            } else {
                defaultConfig.params = data;
            }
        } else {
            defaultConfig.data = data;
        }
        
        // 合并额外配置（但排除已处理的 params）
        if (config && config.params) {
            // params 已经在上面处理了，这里不再合并
            var configWithoutParams = angular.copy(config);
            delete configWithoutParams.params;
            angular.extend(defaultConfig, configWithoutParams);
        } else {
            angular.extend(defaultConfig, config || {});
        }
        
        // 发送请求
        $http(defaultConfig)
            .then(function(response) {
                // 请求成功
                if (response.data && response.data.success !== undefined) {
                    if (response.data.success) {
                        deferred.resolve(response.data);
                    } else {
                        deferred.reject({
                            message: response.data.message || '操作失败',
                            data: response.data
                        });
                    }
                } else {
                    deferred.resolve(response.data);
                }
            }, function(error) {
                // 请求失败
                var errorMsg = '网络请求失败';
                if (error.data && error.data.message) {
                    errorMsg = error.data.message;
                } else if (error.statusText) {
                    errorMsg = error.statusText;
                }
                deferred.reject({
                    message: errorMsg,
                    status: error.status,
                    data: error.data
                });
            });
        
        return deferred.promise;
    }
    
    return {
        /**
         * GET 请求
         * @param {String} url - 请求 URL
         * @param {Object} params - 查询参数
         * @returns {Promise}
         */
        get: function(url, params) {
            return request('GET', url, params);
        },
        
        /**
         * POST 请求
         * @param {String} url - 请求 URL
         * @param {Object} data - 请求数据
         * @returns {Promise}
         */
        post: function(url, data) {
            return request('POST', url, data);
        },
        
        /**
         * PUT 请求
         * @param {String} url - 请求 URL
         * @param {Object} data - 请求数据
         * @returns {Promise}
         */
        put: function(url, data) {
            return request('PUT', url, data);
        },
        
        /**
         * DELETE 请求
         * @param {String} url - 请求 URL
         * @param {Object} params - 查询参数或请求体数据
         * @returns {Promise}
         */
        delete: function(url, params) {
            // DELETE 请求可以传递 data（请求体）或 params（查询参数）
            // 如果 params 中有 data 属性，则使用 data，否则使用 params 作为查询参数
            if (params && params.data) {
                return request('DELETE', url, params.data, { params: params.params });
            }
            return request('DELETE', url, params);
        }
    };
}]);

