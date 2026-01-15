'use strict';

//为adminApp模块（后台管理）定义控制器
adminApp.controller('adminCtrl', ['$scope', '$http', function($scope, $http) {

}]);

//后台管理模块左侧导航栏控制器
adminApp.controller('navCtrl', ['$scope', '$http', '$location',
    function($scope, $http, $location) {
        /**
         * 需求：默认为显示导航第一个功能，点击导航切换右侧页面，且高亮当前导航项
         */

        //设定功能名称
        var navGroups = [
            {
                navName: '仪表盘',
                urlName: 'dashboard'
            },
            {
                navName: '添加类别',
                urlName: 'addType'
            }, {
                navName: '管理全部类别',
                urlName: 'seeAllType'
            }, {
                navName: '添加书籍',
                urlName: 'addBook'
            }, {
                navName: '管理全部书籍',
                urlName: 'seeAllBook'
            }, {
                navName: '学生管理',
                urlName: 'studentManage'
            }, {
                navName: '借阅记录管理',
                urlName: 'seeAllBorrow'
            }, {
                navName: '预约管理',
                urlName: 'reservationManage'
            }, {
                navName: '公告管理',
                urlName: 'announcementManage'
            }, {
                navName: '统计分析',
                urlName: 'statistics'
            }, {
                navName: '添加管理员',
                urlName: 'addAdmin'
            }, {
                navName: '修改密码',
                urlName: 'manageAccount'
            }
        ];
        $scope.navGroups = navGroups;

        // 加载当前管理员信息
        $scope.currentAdmin = {
            Admin_name: '管理员'
        };
        
        $http({
            method: 'GET',
            url: '/api/admin/current'
        }).then(function successCallback(response) {
            if (response.status === 200 && response.data.success) {
                $scope.currentAdmin = response.data.data;
            }
        }, function errorCallback(response) {
            console.error('获取管理员信息失败');
        });
    }
]);

//添加类别
adminApp.controller('addBookType', ['$scope', '$http',
    function($scope, $http) {
        //检验通过
        $scope.addType = function(valid, event) {
            $scope.formData = {
                typeName: $scope.typeName
            };
            if (valid) {
                //发送数据到后台
                $http({
                    method: 'POST',
                    url: '/addType',
                    headers: {
                        //表单的报头格式
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    data: $.param($scope.formData) //发送user数据到后台，这里用到了jQ
                }).then(function successCallback(response) {
                    if (response.status === 200) {
                        $scope.typeName = "";
                        alert(response.data.success);
                    }
                }, function errorCallback(response) {
                    alert("添加书籍类别失败");
                });
            }
        }
    }
]);

//查看全部类别
adminApp.controller('seeAllType', ['$scope', '$http',
    function($scope, $http) {
        $scope.filterOptions = {
            filterText: "",
            useExternalFilter: true
        };
        $scope.totalServerItems = 0;
        $scope.pagingOptions = {
            pageSizes: [5, 10, 50],
            pageSize: 10,
            currentPage: 1
        };

        //设置页面数据
        $scope.setPagingData = function(data, page, pageSize) {
            var pagedData = data.slice((page - 1) * pageSize, page * pageSize);
            $scope.bookTypes = pagedData;
            $scope.totalServerItems = data.length;
            if (!$scope.$$phase) {
                $scope.$apply();
            }
        };

        //异步获取页面数据
        $scope.getPagedDataAsync = function(pageSize, page, searchText) {
            setTimeout(function() {
                var data;
                if (searchText) {
                    var ft = searchText.toLowerCase();
                    //获取模拟的书籍类别json文件
                    $http.get('/seeAllType')
                        .success(function(largeLoad) {
                            data = largeLoad.filter(function(item) {
                                return JSON.stringify(item).toLowerCase().indexOf(ft) != -1;
                            });
                            $scope.setPagingData(data, page, pageSize);
                        });
                } else {
                    $http({
                        method: 'GET',
                        url: '/seeAllType'
                    }).then(function successCallback(response) {
                        console.log(response);
                        if (response.status === 200) {
                            $scope.setPagingData(response.data, page, pageSize);
                        }
                    }, function errorCallback(response) {
                        alert("获取书籍类别数据失败");
                    });
                }
            }, 100);
        };

        $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage);

        //监听排序等
        $scope.$watch('pagingOptions', function(newVal, oldVal) {
            if (newVal !== oldVal && newVal.currentPage !== oldVal.currentPage) {
                $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
            }
        }, true);
        $scope.$watch('filterOptions', function(newVal, oldVal) {
            if (newVal !== oldVal) {
                $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
            }
        }, true);

        $scope.gridOptions = {
            data: 'bookTypes',
            appScopeProvider: $scope,
            columnDefs: [{
                field: 'Sort_id',
                displayName: '类别ID',
                width: '10%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Sort_name',
                displayName: '类别名称',
                width: '20%',
                pinnable: true,
                sortable: true,
                enableCellEdit: true
            }, {
                field: 'action',
                displayName: '操作',
                width: '20%',
                enableCellEdit: false,
                cellTemplate: '<div class="ngCellText">' +
                    '<button class="btn btn-primary btn-xs" ng-click="updateTypeAction(row.entity)">修改</button> ' +
                    '<button class="btn btn-danger btn-xs" ng-click="deleteTypeAction(row.entity)">删除</button>' +
                    '</div>'
            }],
            enablePaging: true,
            showFooter: true,
            showGroupPanel: true,
            totalServerItems: 'totalServerItems',
            pagingOptions: $scope.pagingOptions,
            filterOptions: $scope.filterOptions
        };

        // 包装函数，确保作用域正确
        $scope.updateTypeAction = function(typeEntity) {
            console.log('=== updateTypeAction 被调用 ===', typeEntity);
            $scope.updateType(typeEntity);
        };

        $scope.deleteTypeAction = function(typeEntity) {
            console.log('=== deleteTypeAction 被调用 ===', typeEntity);
            $scope.deleteType(typeEntity);
        };

        $scope.updateType = function(row) {
            console.log('=== updateType 被调用 ===', row);
            
            // 统一处理参数，支持 row 和 row.entity
            var typeEntity = row.entity || row;
            
            if (!typeEntity || !typeEntity.Sort_id) {
                console.error('缺少类别ID，row:', row);
                alert('❌ 错误：缺少类别ID');
                return;
            }
            
            //包装数据传递到后台
            var obj = {
                id: typeEntity.Sort_id,
                typeName: typeEntity.Sort_name || ''
            };
            
            if (!obj.typeName || obj.typeName.trim() === '') {
                alert('❌ 错误：类别名称不能为空');
                return;
            }
            
            console.log('准备更新类别:', obj);
            
            $http({
                method: 'PUT',
                url: '/seeAllType/' + obj.id,
                headers: {
                    'Content-Type': 'application/json'
                },
                data: obj
            }).then(function successCallback(response) {
                console.log('更新类别响应:', response);
                if (response.status === 200 && response.data && response.data.success) {
                    alert('✅ ' + response.data.success);
                    // 刷新数据
                    $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
                } else {
                    alert('❌ 修改类别失败: ' + (response.data ? (response.data.message || '未知错误') : '未知错误'));
                }
            }, function errorCallback(response) {
                console.error('更新类别失败:', response);
                var errorMsg = '修改类别失败';
                if (response.data) {
                    if (response.data.message) {
                        errorMsg = response.data.message;
                    } else if (response.data.success) {
                        errorMsg = response.data.success;
                }
                }
                alert('❌ ' + errorMsg);
            });
        };

        $scope.deleteType = function(row) {
            console.log('=== deleteType 被调用 ===', row);
            
            // 统一处理参数，支持 row 和 row.entity
            var typeEntity = row.entity || row;
            
            if (!typeEntity || !typeEntity.Sort_id) {
                console.error('缺少类别ID，row:', row);
                alert('❌ 错误：缺少类别ID');
                return;
            }
            
            var typeId = typeEntity.Sort_id;
            var typeName = typeEntity.Sort_name || '未知类别';
            
            if (!confirm('确定要删除类别"' + typeName + '"吗？')) {
                return;
            }
            
            console.log('准备删除类别 ID:', typeId);
            
            $http({
                method: 'DELETE',
                url: '/seeAllType/' + typeId
            }).then(function successCallback(response) {
                console.log('删除类别响应:', response);
                if (response.status === 200 && response.data && response.data.success) {
                    alert('✅ ' + response.data.success);
                    // 刷新数据
                        $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
                } else {
                    alert('❌ 删除类别失败: ' + (response.data ? (response.data.message || '未知错误') : '未知错误'));
                }
            }, function errorCallback(response) {
                console.error('删除类别失败:', response);
                var errorMsg = '删除类别失败';
                if (response.data) {
                    if (response.data.message) {
                        errorMsg = response.data.message;
                    } else if (response.data.success) {
                        errorMsg = response.data.success;
                    }
                }
                // 检查是否是外键约束错误
                if (response.status === 500 && response.data && response.data.message) {
                    if (response.data.message.indexOf('foreign key') !== -1 || 
                        response.data.message.indexOf('外键') !== -1) {
                        errorMsg = '无法删除该类别：该类别下还有书籍，请先删除相关书籍后再试';
            }
                }
                alert('❌ ' + errorMsg);
            });
        };
    }
]);

//添加书籍
adminApp.controller('addBook', ['$scope', '$http',
    function($scope, $http) {
        //对类别进行加载
        $http.get('/seeAllType')
            .success(function(largeLoad) {
                $scope.types = largeLoad;
            });

        //提交的时候
        $scope.addBook = function(valid, event) {
            if (event) {
                event.preventDefault();
            }
            
            // 日期格式化函数，将 Date 对象或日期字符串转换为 YYYY-MM-DD 格式
            function formatDateForSubmission(dateValue) {
                if (!dateValue) {
                    return ''; // 如果日期为空，返回空字符串
                }
                
                var date;
                
                // 如果是 Date 对象
                if (dateValue instanceof Date) {
                    date = dateValue;
                }
                // 如果已经是 YYYY-MM-DD 格式的字符串（HTML5 date input 的直接值）
                else if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
                    return dateValue; // 直接返回，已经是正确格式
                }
                // 如果是其他格式的字符串，尝试解析
                else if (typeof dateValue === 'string') {
                    date = new Date(dateValue);
                }
                // 其他情况，尝试转换
                else {
                    date = new Date(dateValue);
                }
                
                // 验证日期是否有效
                if (!date || isNaN(date.getTime())) {
                    console.warn('无效的日期值:', dateValue);
                    return ''; // 返回空字符串
                }
                
                // 转换为 YYYY-MM-DD 格式
                var year = date.getFullYear();
                var month = String(date.getMonth() + 1).padStart(2, '0');
                var day = String(date.getDate()).padStart(2, '0');
                return year + '-' + month + '-' + day;
            }
            
            // 格式化出版日期
            var formattedPubDate = formatDateForSubmission($scope.pubDate);
            console.log('原始日期值:', $scope.pubDate, '类型:', typeof $scope.pubDate);
            console.log('格式化后的日期:', formattedPubDate);
            
            $scope.formData = {
                bookName: $scope.bookName,
                writer: $scope.writer,
                typeId: $scope.typeId, //类别
                price: $scope.price,
                pubCompany: $scope.pubCompany,
                pubDate: formattedPubDate, // 使用格式化后的日期
                sum: $scope.sum,
                currentNum: $scope.currentNum || $scope.sum, // 如果没有指定当前数量，默认等于总数量
                brief: $scope.brief || '',
                imageName: $scope.imageName || ''
            };

            console.log('提交添加书籍表单 - 表单数据:', $scope.formData);
            console.log('表单验证状态:', valid);

            //检验通过
            if (valid) {
                //发送数据到后台
                $http({
                    method: 'POST',
                    url: '/addBook',
                    headers: {
                        //表单的报头格式
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    data: $.param($scope.formData) //发送user数据到后台，这里用到了jQ
                }).then(function successCallback(response) {
                    console.log('添加书籍响应:', response);
                    console.log('响应状态码:', response.status);
                    console.log('响应数据:', response.data);
                    
                    if (response.status === 200 && response.data && response.data.success) {
                        // 先弹出成功消息
                        alert('✅ ' + response.data.success);
                        
                        //添加成功，清空输入项
                        $scope.bookName = '';
                        $scope.writer = '';
                        $scope.typeId = '';
                        $scope.price = '';
                        $scope.pubCompany = '';
                        $scope.pubDate = '';
                        $scope.sum = '';
                        $scope.currentNum = '';
                        $scope.brief = '';
                        $scope.imageName = '';
                        
                        // 重置表单状态
                        if ($scope.addBookForm) {
                            if (typeof $scope.addBookForm.$setPristine === 'function') {
                                $scope.addBookForm.$setPristine();
                            }
                            // $setUntouched 在 AngularJS 1.3.0-beta.14 中可能不存在
                            if (typeof $scope.addBookForm.$setUntouched === 'function') {
                                $scope.addBookForm.$setUntouched();
                            }
                        }
                    } else if (response.status === 200) {
                        // 即使后端返回200，但数据格式异常，也显示成功
                        alert('✅ 添加书籍成功');
                        
                        //添加成功，清空输入项
                        $scope.bookName = '';
                        $scope.writer = '';
                        $scope.typeId = '';
                        $scope.price = '';
                        $scope.pubCompany = '';
                        $scope.pubDate = '';
                        $scope.sum = '';
                        $scope.currentNum = '';
                        $scope.brief = '';
                        $scope.imageName = '';
                        
                        // 重置表单状态
                        if ($scope.addBookForm) {
                            if (typeof $scope.addBookForm.$setPristine === 'function') {
                                $scope.addBookForm.$setPristine();
                            }
                            // $setUntouched 在 AngularJS 1.3.0-beta.14 中可能不存在
                            if (typeof $scope.addBookForm.$setUntouched === 'function') {
                                $scope.addBookForm.$setUntouched();
                            }
                        }
                    } else {
                        alert('❌ ' + (response.data ? (response.data.message || '添加书籍失败') : '添加书籍失败'));
                    }
                }, function errorCallback(response) {
                    console.error('添加书籍失败:', response);
                    console.error('错误状态码:', response.status);
                    console.error('错误数据:', response.data);
                    
                    var errorMsg = '添加书籍失败';
                    if (response.data) {
                        if (response.data.message) {
                            errorMsg = response.data.message;
                        } else if (response.data.success === false) {
                            errorMsg = '添加书籍失败';
                        } else if (response.data.success) {
                            // 有时候错误信息在 success 字段中
                            errorMsg = response.data.success;
                        }
                    }
                    alert('❌ ' + errorMsg);
                });
            } else {
                alert('请填写必填项（书名和价格）');
            }
        }
    }
]);

//查看全部书籍
adminApp.controller('seeAllBook', ['$scope', '$http', '$timeout',
    function($scope, $http, $timeout) {
        $scope.filterOptions = {
            filterText: "",
            useExternalFilter: true
        };
        $scope.totalServerItems = 0;
        $scope.pagingOptions = {
            pageSizes: [5, 10, 50, 100],
            pageSize: 10,
            currentPage: 1
        };

        //设置页面数据 - 按状态分组显示
        $scope.setPagingData = function(data, page, pageSize) {
            // 分离在库书籍和下架书籍
            var inStockBooks = [];  // status = 1 或在库
            var offShelfBooks = []; // status = 0 或下架
            
            if (data && Array.isArray(data)) {
                data.forEach(function(book) {
                    // status = 1 或 status IS NULL (兼容旧数据) 表示在库
                    if (book.status === 1 || book.status === null || book.status === undefined) {
                        inStockBooks.push(book);
                    } else if (book.status === 0) {
                        offShelfBooks.push(book);
                    } else {
                        // 其他状态，默认算作在库
                        inStockBooks.push(book);
                    }
                });
            }
            
            // 合并：先显示在库书籍，再显示下架书籍
            $scope.books = inStockBooks.concat(offShelfBooks);
            $scope.totalServerItems = $scope.books.length;
            
            // 分页处理
            var pagedData = $scope.books.slice((page - 1) * pageSize, page * pageSize);
            $scope.books = pagedData;
            
            if (!$scope.$$phase) {
                $scope.$apply();
            }
        };

        //异步获取页面数据
        $scope.getPagedDataAsync = function(pageSize, page, searchText) {
            setTimeout(function() {
                var data;
                if (searchText) {
                    var ft = searchText.toLowerCase();
                    //获取模拟的书籍json文件
                    $http.get('/seeAllBook')
                        .success(function(largeLoad) {
                            data = largeLoad.filter(function(item) {
                                return JSON.stringify(item).toLowerCase().indexOf(ft) != -1;
                            });
                            $scope.setPagingData(data, page, pageSize);
                        });
                } else {
                    $http({
                        method: 'GET',
                        url: '/seeAllBook'
                    }).then(function successCallback(response) {
                        console.log(response);
                        if (response.status === 200) {
                            $scope.setPagingData(response.data, page, pageSize);
                        }
                    }, function errorCallback(response) {
                        alert("获取书籍数据失败");
                    });
                }
            }, 100);
        };

        $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage);

        //监听排序等
        $scope.$watch('pagingOptions', function(newVal, oldVal) {
            if (newVal !== oldVal && newVal.currentPage !== oldVal.currentPage) {
                $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
            }
        }, true);
        $scope.$watch('filterOptions', function(newVal, oldVal) {
            if (newVal !== oldVal) {
                $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
            }
        }, true);

        // 检查书籍是否下架
        $scope.isOffShelf = function(book) {
            return book && book.status === 0;
        };
        
        // 行样式类函数 - 根据书籍状态设置样式
        $scope.getRowClass = function(row) {
            if (row && row.entity && row.entity.status === 0) {
                return 'off-shelf-book';
            }
            return '';
        };
        
        // 确保 grid.appScope 可以访问当前作用域的函数
        // 这与类别管理的实现方式相同，使用 grid.appScope
        $scope.gridOptions = {
            data: 'books',
            // 使用 rowClasses 函数动态设置行样式
            rowClasses: function(row) {
                if (row && row.entity && row.entity.status === 0) {
                    return 'off-shelf-book';
                }
                return '';
            },
            columnDefs: [{
                field: 'Book_num',
                displayName: '图书编号',
                width: '7%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false,
                cellTemplate: '<div class="ngCellText" ng-class="{\'off-shelf-text\': row.entity.status === 0}">{{row.getProperty(col.field)}}</div>'
            }, {
                field: 'status',
                displayName: '状态',
                width: '6%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false,
                cellTemplate: '<div class="ngCellText">' +
                             '<span ng-if="row.entity.status === 1 || row.entity.status === null || row.entity.status === undefined" class="label label-success">在库</span>' +
                             '<span ng-if="row.entity.status === 0" class="label label-default">已下架</span>' +
                             '</div>'
            }, {
                field: 'Book_name',
                displayName: '图书名称',
                width: '11%',
                pinnable: true,
                sortable: true,
                enableCellEdit: true,
                cellTemplate: '<div class="ngCellText" ng-class="{\'off-shelf-text\': row.entity.status === 0}">{{row.getProperty(col.field)}}</div>'
            }, {
                field: 'Writer',
                displayName: '作者',
                width: '8%',
                pinnable: true,
                sortable: true,
                enableCellEdit: true,
                cellTemplate: '<div class="ngCellText" ng-class="{\'off-shelf-text\': row.entity.status === 0}">{{row.getProperty(col.field)}}</div>'
            }, {
                field: 'Sort_name',
                displayName: '类别',
                width: '5%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false,
                cellTemplate: '<div class="ngCellText" ng-class="{\'off-shelf-text\': row.entity.status === 0}">{{row.getProperty(col.field)}}</div>'
            }, {
                field: 'Price',
                displayName: '价格',
                width: '5%',
                pinnable: true,
                sortable: true,
                enableCellEdit: true,
                cellTemplate: '<div class="ngCellText" ng-class="{\'off-shelf-text\': row.entity.status === 0}">{{row.getProperty(col.field)}}</div>'
            }, {
                field: 'Pub_company',
                displayName: '出版社',
                width: '9%',
                pinnable: true,
                sortable: true,
                enableCellEdit: true,
                cellTemplate: '<div class="ngCellText" ng-class="{\'off-shelf-text\': row.entity.status === 0}">{{row.getProperty(col.field)}}</div>'
            }, {
                field: 'Pub_date',
                displayName: '出版日期',
                width: '8%',
                pinnable: true,
                sortable: true,
                enableCellEdit: true,
                cellFilter: 'date:\'yyyy-MM-dd\'',
                cellTemplate: '<div class="ngCellText" ng-class="{\'off-shelf-text\': row.entity.status === 0}">{{row.getProperty(col.field) | date:\'yyyy-MM-dd\'}}</div>'
            }, {
                field: 'Total_num',
                displayName: '总数量',
                width: '5%',
                pinnable: true,
                sortable: true,
                enableCellEdit: true,
                cellTemplate: '<div class="ngCellText" ng-class="{\'off-shelf-text\': row.entity.status === 0}">{{row.getProperty(col.field)}}</div>'
            }, {
                field: 'Current_num',
                displayName: '当前数量',
                width: '6%',
                pinnable: true,
                sortable: true,
                enableCellEdit: true,
                cellTemplate: '<div class="ngCellText" ng-class="{\'off-shelf-text\': row.entity.status === 0}">{{row.getProperty(col.field)}}</div>'
            }, {
                field: 'Brief',
                displayName: '简介',
                width: '13%',
                pinnable: true,
                sortable: true,
                enableCellEdit: true,
                cellTemplate: '<div class="ngCellText" ng-class="{\'off-shelf-text\': row.entity.status === 0}">{{row.getProperty(col.field)}}</div>'
            }, {
                field: 'action',
                displayName: '操作',
                width: '16%',
                enableCellEdit: false,
                cellTemplate: '<div class="ngCellText">' +
                    '<button class="btn btn-primary btn-xs" ng-click="updateBookAction(row.entity)">修改</button> ' +
                    '<button ng-if="row.entity.status === 1 || row.entity.status === null || row.entity.status === undefined" ' +
                            'class="btn btn-danger btn-xs" ng-click="deleteBookAction(row.entity)">下架</button> ' +
                    '<button ng-if="row.entity.status === 0" ' +
                            'class="btn btn-success btn-xs" ng-click="shelfBookAction(row.entity)">上架</button>' +
                    '</div>'
            }],
            enablePaging: true,
            showFooter: true,
            showGroupPanel: true,
            // selectedItems: $scope.mySelections,
            // multiSelect: false, //多选
            totalServerItems: 'totalServerItems',
            // enableCellSelection: true, 
            pagingOptions: $scope.pagingOptions,
            filterOptions: $scope.filterOptions
        };
        
        // 创建包装函数，使其可以在 ng-grid 的 cellTemplate 中访问
        $scope.updateBookAction = function(row) {
            console.log('=== updateBookAction 被调用 ===', row);
            $scope.updateBook(row);
        };
        
        $scope.deleteBookAction = function(row) {
            console.log('=== deleteBookAction 被调用（下架） ===', row);
            $scope.deleteBook(row);
        };
        
        $scope.shelfBookAction = function(row) {
            console.log('=== shelfBookAction 被调用（上架） ===', row);
            $scope.shelfBook(row);
        };

        $scope.updateBook = function(row) {
            console.log('=== updateBook 被调用 ===', row);
            console.log('传入的 row 参数:', row);
            console.log('row 的类型:', typeof row);
            console.log('row.entity:', row ? row.entity : 'row is null/undefined');
            
            // 兼容两种调用方式：
            // 1. 直接传入书籍对象：{Book_num: 1, Book_name: "xxx", ...}
            // 2. 传入包含 entity 的对象：{entity: {Book_num: 1, Book_name: "xxx", ...}}
            var bookEntity = null;
            
            if (!row) {
                console.error('错误：row 参数为空');
                alert('❌ 错误：参数无效');
                return;
            }
            
            // 尝试获取书籍实体对象
            if (row.entity) {
                bookEntity = row.entity;
            } else if (row.Book_num || row.id) {
                // 如果 row 本身就是书籍对象
                bookEntity = row;
            } else {
                console.error('无法识别参数格式，row:', row);
                alert('❌ 错误：无法识别书籍数据格式');
                return;
            }
            
            if (!bookEntity || (!bookEntity.Book_num && !bookEntity.id)) {
                console.error('缺少书籍编号，bookEntity:', bookEntity);
                alert('❌ 错误：缺少书籍编号');
                return;
            }
            
            // 统一使用 Book_num 作为书籍编号
            var bookNum = bookEntity.Book_num || bookEntity.id;
            
            // 日期格式化函数，将日期转换为 YYYY-MM-DD 格式
            function formatDateForUpdate(dateValue) {
                if (!dateValue) {
                    return null;
                }
                
                // 如果已经是 YYYY-MM-DD 格式
                if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
                    return dateValue;
                }
                
                // 尝试解析日期
                var date = new Date(dateValue);
                if (!date || isNaN(date.getTime())) {
                    console.warn('无效的日期值:', dateValue);
                    return null;
                }
                
                // 转换为 YYYY-MM-DD 格式
                var year = date.getFullYear();
                var month = String(date.getMonth() + 1).padStart(2, '0');
                var day = String(date.getDate()).padStart(2, '0');
                return year + '-' + month + '-' + day;
            }
            
            //包装数据传递到后台
            var obj = {
                id: bookNum,
                bookName: bookEntity.Book_name || '',
                writer: bookEntity.Writer || '',
                typeId: bookEntity.Sort_id || 0, //类别id
                typeName: bookEntity.Sort_name || '', //类别名
                price: parseFloat(bookEntity.Price) || 0,
                pubCompany: bookEntity.Pub_company || '',
                pubDate: formatDateForUpdate(bookEntity.Pub_date), // 格式化日期为 YYYY-MM-DD
                sum: parseInt(bookEntity.Total_num) || 0,
                currentNum: parseInt(bookEntity.Current_num) || 0,
                brief: bookEntity.Brief || '',
                imageName: bookEntity.imageName || ''
            };
            
            console.log('准备更新书籍:', obj);
            console.log('原始书籍对象:', bookEntity);
            console.log('原始日期值:', bookEntity.Pub_date, '格式化后:', obj.pubDate);
            
            if (!obj.id) {
                alert('❌ 错误：缺少书籍编号');
                return;
            }
            
            $http({
                method: 'PUT',
                url: '/seeAllBook/' + obj.id,
                headers: {
                    'Content-Type': 'application/json'
                },
                data: obj
            }).then(function successCallback(response) {
                console.log('更新书籍响应:', response);
                if (response.status === 200 && response.data && response.data.success) {
                    alert('✅ ' + response.data.success);
                    // 刷新数据
                    $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
                } else {
                    alert('❌ 更新书籍失败: ' + (response.data ? response.data.message || '未知错误' : '未知错误'));
                }
            }, function errorCallback(response) {
                console.error('更新书籍失败:', response);
                var errorMsg = '更新书籍失败';
                if (response.data) {
                    if (response.data.message) {
                        errorMsg = response.data.message;
                    } else if (response.data.success) {
                        errorMsg = response.data.success;
                }
                }
                alert('❌ ' + errorMsg);
            });
        };

        $scope.deleteBook = function(row) {
            console.log('=== deleteBook 被调用（下架操作） ===', row);
            
            // 兼容两种调用方式：
            // 1. 直接传入书籍对象：{Book_num: 1, Book_name: "xxx", ...}
            // 2. 传入包含 entity 的对象：{entity: {Book_num: 1, Book_name: "xxx", ...}}
            var bookEntity = row.entity || row;
            
            if (!bookEntity || !bookEntity.Book_num) {
                console.error('缺少书籍编号，row:', row);
                alert('❌ 错误：缺少书籍编号');
                return;
            }
            
            var bookNum = bookEntity.Book_num;
            var bookName = bookEntity.Book_name || '未知';
            
            if (!confirm('确定要下架书籍《' + bookName + '》吗？\n书籍编号：' + bookNum)) {
                return;
            }
            
            console.log('准备下架书籍编号:', bookNum);
            
            $http({
                method: 'DELETE',
                url: '/seeAllBook/' + bookNum
            }).then(function successCallback(response) {
                console.log('下架书籍响应:', response);
                if (response.status === 200 && response.data && response.data.success) {
                    alert('✅ ' + response.data.success);
                    // 刷新数据
                    $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
                } else {
                    alert('❌ 下架书籍失败: ' + (response.data ? response.data.message || '未知错误' : '未知错误'));
                }
            }, function errorCallback(response) {
                console.error('下架书籍失败:', response);
                var errorMsg = '下架书籍失败';
                if (response.data) {
                    if (response.data.message) {
                        errorMsg = response.data.message;
                    } else if (response.data.success) {
                        errorMsg = response.data.success;
                    }
                }
                alert('❌ ' + errorMsg);
            });
        };
        
        $scope.shelfBook = function(row) {
            console.log('=== shelfBook 被调用（上架操作） ===', row);
            
            // 兼容两种调用方式
            var bookEntity = row.entity || row;
            
            if (!bookEntity || !bookEntity.Book_num) {
                console.error('缺少书籍编号，row:', row);
                alert('❌ 错误：缺少书籍编号');
                return;
            }
            
            var bookNum = bookEntity.Book_num;
            var bookName = bookEntity.Book_name || '未知';
            
            if (!confirm('确定要上架书籍《' + bookName + '》吗？\n书籍编号：' + bookNum)) {
                return;
            }
            
            console.log('准备上架书籍编号:', bookNum);
            
            $http({
                method: 'PUT',
                url: '/seeAllBook/' + bookNum + '/shelf',
                headers: {
                    'Content-Type': 'application/json'
                },
                data: { status: 1 }
            }).then(function successCallback(response) {
                console.log('上架书籍响应:', response);
                if (response.status === 200 && response.data && response.data.success) {
                    alert('✅ ' + response.data.success);
                    // 刷新数据
                    $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
                } else {
                    alert('❌ 上架书籍失败: ' + (response.data ? response.data.message || '未知错误' : '未知错误'));
                }
            }, function errorCallback(response) {
                console.error('上架书籍失败:', response);
                var errorMsg = '上架书籍失败';
                if (response.data) {
                    if (response.data.message) {
                        errorMsg = response.data.message;
                    } else if (response.data.success) {
                        errorMsg = response.data.success;
                    }
                }
                alert('❌ ' + errorMsg);
            });
        };
        
        // 将函数直接绑定到所有可能的作用域，确保 cellTemplate 可以访问
        // 由于 ng-grid 创建了多个子作用域，我们需要确保函数在所有相关作用域中可用
        $timeout(function() {
            var gridElements = document.querySelectorAll('.gridStyle');
            if (gridElements.length > 0) {
                var gridElement = gridElements[gridElements.length - 1];
                var gridScope = angular.element(gridElement).scope();
                
                // 递归设置所有子作用域的函数
                function setupScopeFunctions(scope, depth) {
                    if (!scope || depth > 20) return;
                    
                    // 在每个作用域上设置函数
                    scope.updateBookAction = $scope.updateBookAction;
                    scope.deleteBookAction = $scope.deleteBookAction;
                    scope.shelfBookAction = $scope.shelfBookAction;
                    scope.updateBook = $scope.updateBook;
                    scope.deleteBook = $scope.deleteBook;
                    scope.shelfBook = $scope.shelfBook;
                    
                    // 继续设置子作用域
                    var child = scope.$$childHead;
                    while (child) {
                        setupScopeFunctions(child, depth + 1);
                        child = child.$$nextSibling;
                    }
                }
                
                setupScopeFunctions(gridScope, 0);
                console.log('✅ seeAllBook 作用域函数已设置');
                console.log('可用函数:', {
                    updateBookAction: typeof $scope.updateBookAction === 'function',
                    deleteBookAction: typeof $scope.deleteBookAction === 'function'
                });
            }
        }, 1000);
    }
]);

//添加管理员
adminApp.controller('addAdmin', ['$scope', '$http',
    function($scope, $http) {
        //检验通过
        $scope.addAdmin = function(valid, event) {
            // 阻止表单默认提交
            if (event) {
                event.preventDefault();
            }
            
            // 验证两次密码是否一致
            if ($scope.psw !== $scope.pswAgain) {
                alert('两次输入的密码不一致，请重新输入！');
                return;
            }
            
            if (!valid) {
                alert('请填写所有必填项！');
                return;
            }
            
            // 准备发送到后端的数据，字段名要匹配后端期望的 username 和 password
            $scope.formData = {
                username: $scope.uName,  // 使用模板中的 uName
                password: $scope.psw     // 使用模板中的 psw
            };
            
            console.log('准备添加管理员:', $scope.formData);
            
                //发送数据到后台
                $http({
                    method: 'POST',
                    url: '/addAdmin',
                    headers: {
                        //表单的报头格式
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    data: $.param($scope.formData) //发送user数据到后台，这里用到了jQ
                }).then(function successCallback(response) {
                console.log('添加管理员响应:', response);
                console.log('响应状态码:', response.status);
                console.log('响应数据:', response.data);
                
                if (response.status === 200 && response.data && response.data.success) {
                    // 先弹出成功消息
                    alert('✅ ' + response.data.success);
                    
                    // 清空输入项
                    $scope.uName = "";
                    $scope.psw = "";
                    $scope.pswAgain = "";
                    
                    // 重置表单验证状态
                    if ($scope.adminForm) {
                        if (typeof $scope.adminForm.$setPristine === 'function') {
                            $scope.adminForm.$setPristine();
                        }
                        if (typeof $scope.adminForm.$setUntouched === 'function') {
                            $scope.adminForm.$setUntouched();
                        }
                    }
                } else if (response.status === 200) {
                    // 即使后端返回200，但数据格式异常，也显示成功
                    alert('✅ 添加管理员成功');
                    
                    // 清空输入项
                    $scope.uName = "";
                    $scope.psw = "";
                    $scope.pswAgain = "";
                    
                    // 重置表单验证状态
                    if ($scope.adminForm) {
                        if (typeof $scope.adminForm.$setPristine === 'function') {
                            $scope.adminForm.$setPristine();
                        }
                        if (typeof $scope.adminForm.$setUntouched === 'function') {
                            $scope.adminForm.$setUntouched();
                        }
                    }
                } else if (response.status === 403) {
                    alert('⚠️ ' + (response.data.success || '该管理员账号已存在'));
                } else {
                    alert('❌ 添加管理员失败，状态码: ' + response.status);
                    }
                }, function errorCallback(response) {
                console.error('添加管理员失败:', response);
                console.error('错误状态码:', response.status);
                console.error('错误数据:', response.data);
                
                if (response.status === 403) {
                    alert('⚠️ ' + (response.data.success || '该管理员账号已存在'));
                } else if (response.status === 400) {
                    alert('❌ ' + (response.data.message || '参数错误，请检查输入'));
                } else if (response.status === 500) {
                    alert('❌ ' + (response.data.message || '服务器错误，请稍后重试'));
                } else {
                    var errorMsg = '添加管理员失败';
                    if (response.data) {
                        if (response.data.message) {
                            errorMsg = response.data.message;
                        } else if (response.data.success) {
                            errorMsg = response.data.success;
            }
                    }
                    alert('❌ ' + errorMsg);
                }
            });
        }
    }
]);

//更改密码
adminApp.controller('manageAccount', ['$scope', '$http',
    function($scope, $http) {
        // 初始化：获取当前管理员信息
        $scope.init = function() {
            $http.get('/api/admin/current').then(function(response) {
                if (response.data && response.data.success && response.data.data) {
                    $scope.uName = response.data.data.Admin_name;
                }
            }, function(error) {
                console.error('获取管理员信息失败:', error);
            });
        };
        
        // 重置表单
        $scope.resetForm = function() {
            $scope.pswOld = '';
            $scope.psw = '';
            $scope.pswAgain = '';
            if ($scope.adminForm) {
                if (typeof $scope.adminForm.$setPristine === 'function') {
                    $scope.adminForm.$setPristine();
                }
                if (typeof $scope.adminForm.$setUntouched === 'function') {
                    $scope.adminForm.$setUntouched();
                }
            }
        };
        
        //检验通过
        $scope.changePassword = function(valid, event) {
            if (event) {
                event.preventDefault();
            }
            
            console.log('=== changePassword 被调用 ===');
            console.log('表单验证状态:', valid);
            console.log('账号:', $scope.uName);
            console.log('旧密码:', $scope.pswOld);
            console.log('新密码:', $scope.psw);
            console.log('确认密码:', $scope.pswAgain);
            
            if (!valid) {
                alert('请填写完整的密码信息');
                return;
            }
            
            // 验证新密码长度
            if (!$scope.psw || $scope.psw.length < 6) {
                alert('❌ 新密码长度至少为6位');
                return;
            }
            
            // 验证两次密码是否一致
            if ($scope.psw !== $scope.pswAgain) {
                alert('❌ 两次输入的密码不一致');
                return;
            }
            
            // 验证新密码不能和旧密码相同
            if ($scope.psw === $scope.pswOld) {
                alert('❌ 新密码不能和旧密码相同');
                return;
            }
            
            // 封装数据
            var formData = {
                username: $scope.uName,
                pswOld: $scope.pswOld,
                password: $scope.psw
            };
            
            console.log('准备发送的数据:', {
                username: formData.username,
                pswOld: '***',
                password: '***'
            });
            
                //发送数据到后台
                $http({
                    method: 'POST',
                    url: '/manageAccount',
                    headers: {
                        //表单的报头格式
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                data: $.param(formData) //发送user数据到后台，这里用到了jQ
                }).then(function successCallback(response) {
                console.log('修改密码响应:', response);
                if (response.status === 200 && response.data && response.data.success) {
                    alert('✅ ' + response.data.success);
                    // 清空表单
                    $scope.resetForm();
                } else {
                    alert('❌ 修改密码失败: ' + (response.data ? (response.data.message || '未知错误') : '未知错误'));
                    }
                }, function errorCallback(response) {
                console.error('修改密码失败:', response);
                var errorMsg = '修改密码失败';
                if (response.data) {
                    if (response.data.message) {
                        errorMsg = response.data.message;
                    } else if (response.data.success) {
                        errorMsg = response.data.success;
                    }
                }
                alert('❌ ' + errorMsg);
                });
        };
        
        // 初始化
        $scope.init();
    }
]);

//查看所有借阅记录
adminApp.controller('seeAllBorrow', ['$scope', '$http', '$stateParams',
    function($scope, $http, $stateParams) {
        $scope.filterOptions = {
            filterText: "",
            useExternalFilter: true
        };
        $scope.totalServerItems = 0;
        $scope.pagingOptions = {
            pageSizes: [10, 20, 50, 100],
            pageSize: 10,
            currentPage: 1
        };

        //设置页面数据
        $scope.setPagingData = function(data, page, pageSize, filterText) {
            var filteredData = data;
            
            // 如果URL参数中有bookNum，筛选该图书的借阅记录
            if ($stateParams.bookNum) {
                var bookNum = parseInt($stateParams.bookNum);
                filteredData = filteredData.filter(function(item) {
                    return item.Book_num === bookNum;
                });
                // 设置筛选文本为图书编号，以便在搜索框中显示
                if (!filterText) {
                    $scope.filterOptions.filterText = bookNum.toString();
                }
            }
            
            // 如果URL参数中有studentNum，筛选该学生的借阅记录
            if ($stateParams.studentNum) {
                var studentNum = $stateParams.studentNum;
                filteredData = filteredData.filter(function(item) {
                    return item.Student_num === studentNum;
                });
                // 设置筛选文本为学号，以便在搜索框中显示
                if (!filterText) {
                    $scope.filterOptions.filterText = studentNum;
                }
            }
            
            // 如果还有额外的搜索文本，进行二次筛选
            if (filterText) {
                var ft = filterText.toLowerCase();
                filteredData = filteredData.filter(function(item) {
                    return JSON.stringify(item).toLowerCase().indexOf(ft) != -1;
                });
            }
            
            var pagedData = filteredData.slice((page - 1) * pageSize, page * pageSize);
            $scope.borrowRecords = pagedData;
            $scope.totalServerItems = filteredData.length;
            if (!$scope.$$phase) {
                $scope.$apply();
            }
        };

        //异步获取页面数据
        $scope.getPagedDataAsync = function(pageSize, page, searchText) {
            setTimeout(function() {
                //获取借阅记录数据
                $http({
                    method: 'GET',
                    url: '/seeAllBorrow'
                }).then(function successCallback(response) {
                    console.log(response);
                    if (response.status === 200) {
                        $scope.setPagingData(response.data, page, pageSize, searchText);
                    }
                }, function errorCallback(response) {
                    alert("获取借阅记录数据失败");
                });
            }, 100);
        };

        // 初始化：检查URL参数并加载数据
        var initialFilter = $stateParams.bookNum ? $stateParams.bookNum.toString() : 
                           ($stateParams.studentNum ? $stateParams.studentNum : '');
        $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, initialFilter);

        //监听排序等
        $scope.$watch('pagingOptions', function(newVal, oldVal) {
            if (newVal !== oldVal && newVal.currentPage !== oldVal.currentPage) {
                $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
            }
        }, true);
        $scope.$watch('filterOptions', function(newVal, oldVal) {
            if (newVal !== oldVal) {
                $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
            }
        }, true);

        // 格式化日期
        $scope.formatDate = function(dateStr) {
            if (!dateStr) return '-';
            var date = new Date(dateStr);
            return date.getFullYear() + '-' +
                String(date.getMonth() + 1).padStart(2, '0') + '-' +
                String(date.getDate()).padStart(2, '0');
        };

        // 检查是否逾期
        $scope.isOverdue = function(returnDate, status) {
            if (!returnDate || status === '已归还') return false;
            var today = new Date();
            today.setHours(0, 0, 0, 0);
            var returnDateObj = new Date(returnDate);
            returnDateObj.setHours(0, 0, 0, 0);
            return returnDateObj < today;
        };

        $scope.gridOptions = {
            data: 'borrowRecords',
            columnDefs: [{
                field: 'Id',
                displayName: '借阅ID',
                width: '5%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Student_num',
                displayName: '学号',
                width: '8%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Student_name',
                displayName: '学生姓名',
                width: '8%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Sex',
                displayName: '性别',
                width: '4%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Academy_name',
                displayName: '学院',
                width: '10%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Class_name',
                displayName: '班级',
                width: '8%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Telephone',
                displayName: '联系电话',
                width: '10%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Book_num',
                displayName: '图书编号',
                width: '6%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Book_name',
                displayName: '图书名称',
                width: '12%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Writer',
                displayName: '作者',
                width: '8%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'borrow_date',
                displayName: '借阅日期',
                width: '8%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false,
                cellFilter: 'date:\'yyyy-MM-dd\''
            }, {
                field: 'return_date',
                displayName: '应还日期',
                width: '8%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false,
                cellFilter: 'date:\'yyyy-MM-dd\'',
                cellTemplate: '<div class="ngCellText" ng-class="{\'text-danger\': grid.appScope.isOverdue(row.entity.return_date, row.entity.Status)}">{{row.getProperty(col.field) | date:\'yyyy-MM-dd\'}}</div>'
            }, {
                field: 'actual_return_date',
                displayName: '实际归还日期',
                width: '10%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false,
                cellFilter: 'date:\'yyyy-MM-dd\''
            }, {
                field: 'Status',
                displayName: '状态',
                width: '6%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false,
                cellTemplate: '<div class="ngCellText">' +
                    '<span class="label" ng-class="{' +
                    '\'label-primary\': row.entity.Status === \'借阅中\',' +
                    '\'label-success\': row.entity.Status === \'已归还\',' +
                    '\'label-danger\': row.entity.Status === \'逾期\'' +
                    '}">{{row.getProperty(col.field)}}</span>' +
                    '</div>'
            }, {
                field: 'Money',
                displayName: '费用',
                width: '5%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }],
            enablePaging: true,
            showFooter: true,
            showGroupPanel: true,
            totalServerItems: 'totalServerItems',
            pagingOptions: $scope.pagingOptions,
            filterOptions: $scope.filterOptions
        };
    }
]);

// ============================================
// 学生管理控制器
// ============================================
adminApp.controller('studentManageCtrl', ['$scope', '$http', '$timeout',
    function($scope, $http, $timeout) {
        $scope.filterOptions = {
            filterText: "",
            useExternalFilter: true
        };
        $scope.totalServerItems = 0;
        $scope.pagingOptions = {
            pageSizes: [10, 20, 50, 100],
            pageSize: 10,
            currentPage: 1
        };
        
        $scope.showAddForm = false;
        $scope.showEditForm = false;
        $scope.editingStudent = null;
        
        // 存储控制器作用域引用（用于后续设置 grid.appScope）
        var controllerScope = $scope;
        
        // 加载学院和班级数据（简化版，实际应该从API获取）
        $scope.academies = [
            { Academy_id: '001', Academy_name: '计算机学院' },
            { Academy_id: '002', Academy_name: '文学院' }
        ];
        $scope.classes = [
            { Class_id: '00101', Class_name: '计算机1班', Academy_id: '001' },
            { Class_id: '00102', Class_name: '计算机2班', Academy_id: '001' },
            { Class_id: '00201', Class_name: '中文1班', Academy_id: '002' }
        ];
        
        // 根据选择的学院过滤班级
        $scope.getClassesByAcademy = function(academyId) {
            if (!academyId) return [];
            return $scope.classes.filter(function(c) {
                return c.Academy_id === academyId;
            });
        };

        //设置页面数据
        $scope.setPagingData = function(data, page, pageSize) {
            // 后端已经进行了分页，所以直接使用返回的 list，不需要再次切片
            $scope.students = data.list || [];
            $scope.totalServerItems = data.total || 0;
            if (!$scope.$$phase) {
                $scope.$apply();
            }
        };

        //异步获取页面数据
        $scope.getPagedDataAsync = function(pageSize, page, searchText) {
            var params = {
                page: page,
                pageSize: pageSize,
                search: searchText || ''
            };
            
            $http({
                method: 'GET',
                url: '/api/admin/students',
                params: params
            }).then(function successCallback(response) {
                console.log('获取学生数据响应:', response);
                if (response.status === 200 && response.data) {
                    // 检查返回的数据格式
                    if (response.data.list && Array.isArray(response.data.list)) {
                        $scope.setPagingData(response.data, page, pageSize);
                    } else {
                        console.error('返回数据格式错误:', response.data);
                        alert("获取学生数据失败：返回数据格式不正确");
                    }
                } else {
                    console.error('响应状态或数据异常:', response);
                    alert("获取学生数据失败：服务器返回异常");
                }
            }, function errorCallback(response) {
                console.error('获取学生数据失败:', response);
                var errorMsg = "获取学生数据失败";
                if (response.data && response.data.message) {
                    errorMsg += ": " + response.data.message;
                } else if (response.status) {
                    errorMsg += " (状态码: " + response.status + ")";
                }
                alert(errorMsg);
            });
        };

        $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage);

        //监听排序等
        $scope.$watch('pagingOptions', function(newVal, oldVal) {
            if (newVal !== oldVal && newVal.currentPage !== oldVal.currentPage) {
                $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
            }
        }, true);
        $scope.$watch('filterOptions', function(newVal, oldVal) {
            if (newVal !== oldVal) {
                $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
            }
        }, true);

        // 添加学生
        $scope.showAddStudent = function() {
            $scope.showAddForm = true;
            $scope.showEditForm = false;
            $scope.newStudent = {
                studentNum: '',
                studentName: '',
                academyId: '',
                classId: '',
                sex: '男',
                telephone: '',
                email: '',
                password: '123456'
            };
        };
        
        $scope.addStudent = function() {
            if (!$scope.newStudent.studentNum || !$scope.newStudent.studentName) {
                alert('学号和姓名不能为空');
                return;
            }
            
            $http({
                method: 'POST',
                url: '/api/admin/students',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: $.param($scope.newStudent)
            }).then(function successCallback(response) {
                if (response.status === 200 && response.data.success) {
                    alert(response.data.message || '添加学生成功');
                    $scope.showAddForm = false;
                    $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
                } else {
                    alert(response.data.message || '添加学生失败');
                }
            }, function errorCallback(response) {
                alert(response.data.message || '添加学生失败');
            });
        };
        
        // 编辑学生
        $scope.editStudent = function(student) {
            console.log('=== editStudent 被调用 ===');
            console.log('接收到的student参数:', student);
            console.log('student类型:', typeof student);
            
            if (!student) {
                alert('错误：未接收到学生数据');
                console.error('student参数为空');
                return;
            }
            
            $scope.showEditForm = true;
            $scope.showAddForm = false;
            $scope.editingStudent = angular.copy(student);
            console.log('编辑表单已打开，editingStudent:', $scope.editingStudent);
        };
        
        $scope.updateStudent = function() {
            if (!$scope.editingStudent.Student_num) {
                alert('学号不能为空');
                return;
            }
            
            if (!$scope.editingStudent.Student_name) {
                alert('姓名不能为空');
                return;
            }
            
            if (!$scope.editingStudent.Academy_id || !$scope.editingStudent.Class_id) {
                alert('学院和班级不能为空');
                return;
            }
            
            var data = {
                studentNum: $scope.editingStudent.Student_num,
                studentName: $scope.editingStudent.Student_name,
                academyId: $scope.editingStudent.Academy_id,
                classId: $scope.editingStudent.Class_id,
                sex: $scope.editingStudent.Sex || null,
                telephone: $scope.editingStudent.Telephone || null,
                email: $scope.editingStudent.Email || null
            };
            
            console.log('准备发送PUT请求:', {
                url: '/api/admin/students/' + data.studentNum,
                data: data
            });
            
            $http({
                method: 'PUT',
                url: '/api/admin/students/' + data.studentNum,
                headers: {
                    'Content-Type': 'application/json'
                },
                data: data
            }).then(function successCallback(response) {
                console.log('PUT请求成功:', response);
                if (response.status === 200 && response.data && response.data.success) {
                    alert(response.data.message || '更新学生信息成功');
                    $scope.showEditForm = false;
                    $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
                } else {
                    alert(response.data ? (response.data.message || '更新学生信息失败') : '更新学生信息失败');
                }
            }, function errorCallback(response) {
                console.error('PUT请求失败:', response);
                console.error('错误状态:', response.status);
                console.error('错误数据:', response.data);
                console.error('错误信息:', response.statusText);
                
                var errorMsg = '更新学生信息失败';
                if (response.data && response.data.message) {
                    errorMsg = response.data.message;
                } else if (response.status === 404) {
                    errorMsg = '学生不存在或请求的URL不正确';
                } else if (response.status === 500) {
                    errorMsg = '服务器内部错误，请查看服务器日志';
                } else if (response.status) {
                    errorMsg = '服务器错误 (状态码: ' + response.status + ')';
                } else if (response.statusText) {
                    errorMsg = '网络错误: ' + response.statusText;
                }
                alert(errorMsg);
            });
        };
        
        // 删除学生
        $scope.deleteStudent = function(student) {
            console.log('=== deleteStudent 被调用 ===');
            console.log('接收到的student参数:', student);
            console.log('student类型:', typeof student);
            
            if (!student) {
                alert('错误：未接收到学生数据');
                console.error('student参数为空');
                return;
            }
            
            if (!student.Student_num) {
                alert('错误：学生数据不完整，缺少学号');
                console.error('student.Student_num为空:', student);
                return;
            }
            
            if (!confirm('确定要删除学生"' + (student.Student_name || '未知') + '"吗？\n\n警告：删除后将无法恢复！')) {
                console.log('用户取消了删除操作');
                return;
            }
            
            console.log('准备发送DELETE请求:', {
                url: '/api/admin/students/' + student.Student_num,
                student: student
            });
            
            $http({
                method: 'DELETE',
                url: '/api/admin/students/' + student.Student_num
            }).then(function successCallback(response) {
                console.log('DELETE请求成功:', response);
                if (response.status === 200 && response.data && response.data.success) {
                    alert(response.data.message || '删除学生成功');
                    $scope.getPagedDataAsync($scope.pagingOptions.pageSize, $scope.pagingOptions.currentPage, $scope.filterOptions.filterText);
                } else {
                    alert(response.data ? (response.data.message || '删除学生失败') : '删除学生失败');
                }
            }, function errorCallback(response) {
                console.error('DELETE请求失败:', response);
                console.error('错误状态:', response.status);
                console.error('错误数据:', response.data);
                console.error('错误信息:', response.statusText);
                
                var errorMsg = '删除学生失败';
                if (response.data && response.data.message) {
                    errorMsg = response.data.message;
                } else if (response.status === 404) {
                    errorMsg = '学生不存在或请求的URL不正确';
                } else if (response.status === 400) {
                    errorMsg = response.data && response.data.message ? response.data.message : '无法删除，该学生存在关联数据';
                } else if (response.status === 500) {
                    errorMsg = '服务器内部错误，请查看服务器日志';
                } else if (response.status) {
                    errorMsg = '服务器错误 (状态码: ' + response.status + ')';
                } else if (response.statusText) {
                    errorMsg = '网络错误: ' + response.statusText;
                }
                alert(errorMsg);
            });
        };
        
        // 查看学生借阅统计
        $scope.viewStatistics = function(student) {
            $http({
                method: 'GET',
                url: '/api/admin/students/' + student.Student_num + '/statistics'
            }).then(function successCallback(response) {
                if (response.status === 200 && response.data.success) {
                    var stats = response.data.data;
                    var msg = '学生借阅统计：\n' +
                        '总借阅数：' + (stats.totalBorrows || 0) + '\n' +
                        '当前借阅：' + (stats.currentBorrows || 0) + '\n' +
                        '已归还：' + (stats.returnedBorrows || 0) + '\n' +
                        '逾期次数：' + (stats.overdueCount || 0);
                    alert(msg);
                } else {
                    alert('获取统计信息失败');
                }
            }, function errorCallback(response) {
                alert('获取统计信息失败');
            });
        };

        // 创建包装函数，使其可以在 ng-grid 的 cellTemplate 中访问
        // 这些函数将被放在 grid 的作用域中，直接调用控制器的方法
        $scope.editStudentAction = function(student) {
            console.log('=== editStudentAction 被调用 ===', student);
            $scope.editStudent(student);
        };
        
        $scope.deleteStudentAction = function(student) {
            console.log('=== deleteStudentAction 被调用 ===', student);
            $scope.deleteStudent(student);
        };
        
        $scope.viewStatisticsAction = function(student) {
            console.log('=== viewStatisticsAction 被调用 ===', student);
            $scope.viewStatistics(student);
        };

        $scope.gridOptions = {
            data: 'students',
            columnDefs: [{
                field: 'Student_num',
                displayName: '学号',
                width: '10%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Student_name',
                displayName: '姓名',
                width: '8%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Sex',
                displayName: '性别',
                width: '5%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Academy_name',
                displayName: '学院',
                width: '12%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Class_name',
                displayName: '班级',
                width: '10%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Telephone',
                displayName: '联系电话',
                width: '10%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Email',
                displayName: '邮箱',
                width: '12%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'Lended_num',
                displayName: '已借数量',
                width: '6%',
                pinnable: true,
                sortable: true,
                enableCellEdit: false
            }, {
                field: 'action',
                displayName: '操作',
                width: '27%',
                enableCellEdit: false,
                cellTemplate: '<div class="ngCellText">' +
                    '<button class="btn btn-primary btn-xs" ng-click="$parent.$parent.$parent.editStudentAction(row.entity)">编辑</button> ' +
                    '<button class="btn btn-info btn-xs" ng-click="$parent.$parent.$parent.viewStatisticsAction(row.entity)">统计</button> ' +
                    '<button class="btn btn-danger btn-xs" ng-click="$parent.$parent.$parent.deleteStudentAction(row.entity)">删除</button>' +
                    '</div>'
            }],
            enablePaging: true,
            showFooter: true,
            showGroupPanel: true,
            totalServerItems: 'totalServerItems',
            pagingOptions: $scope.pagingOptions,
            filterOptions: $scope.filterOptions
        };
        
        // 等待 ng-grid 初始化完成后设置 appScope
        $timeout(function() {
            // 查找当前页面的 grid 元素和作用域
            var gridElements = document.querySelectorAll('.gridStyle');
            if (gridElements.length > 0) {
                // 找到最新的 grid（通常是最后一个）
                var gridElement = gridElements[gridElements.length - 1];
                var gridScope = angular.element(gridElement).scope();
                
                // 遍历作用域层级找到 grid 对象
                function findGridScope(scope) {
                    if (!scope) return null;
                    if (scope.grid && scope.grid.appScope !== $scope) {
                        scope.grid.appScope = $scope;
                        console.log('✅ grid.appScope 已设置为控制器作用域');
                        console.log('可用函数:', {
                            editStudent: typeof $scope.editStudent,
                            deleteStudent: typeof $scope.deleteStudent,
                            viewStatistics: typeof $scope.viewStatistics
                        });
                        return scope;
                    }
                    if (scope.$$childHead) {
                        var found = findGridScope(scope.$$childHead);
                        if (found) return found;
                    }
                    if (scope.$$childTail) {
                        var found = findGridScope(scope.$$childTail);
                        if (found) return found;
                    }
                    return null;
                }
                
                var found = findGridScope(gridScope);
                if (!found) {
                    console.warn('⚠️ 未找到 grid 对象，尝试直接访问');
                    // 如果找不到，尝试直接在所有子作用域中查找
                    if (gridScope.$$childHead && gridScope.$$childHead.grid) {
                        gridScope.$$childHead.grid.appScope = $scope;
                        console.log('✅ 通过 $$childHead 设置 grid.appScope');
                    }
                    // 尝试在 $$childTail 中查找
                    if (gridScope.$$childTail && gridScope.$$childTail.grid) {
                        gridScope.$$childTail.grid.appScope = $scope;
                        console.log('✅ 通过 $$childTail 设置 grid.appScope');
                    }
                }
            } else {
                console.warn('⚠️ 未找到 .gridStyle 元素，请检查页面是否已加载');
            }
        }, 1000);
    }
]);

// ============================================
// 预约管理控制器
// ============================================
adminApp.controller('reservationManageCtrl', ['$scope', '$http',
    function($scope, $http) {
        $scope.reservations = [];
        $scope.loading = true;
        
        // 加载预约列表
        $scope.loadReservations = function() {
            $scope.loading = true;
            $http({
                method: 'GET',
                url: '/api/admin/reservations'
            }).then(function successCallback(response) {
                if (response.status === 200 && response.data.success) {
                    $scope.reservations = response.data.data || [];
                }
                $scope.loading = false;
            }, function errorCallback(response) {
                alert('获取预约列表失败');
                $scope.loading = false;
            });
        };
        
        // 注意：预约通知功能已改为自动处理，不再需要手动通知
        // 当获取预约列表时，系统会自动检查图书库存，如果有库存则自动办理借阅
        
        // 取消预约
        $scope.cancelReservation = function(reservation) {
            if (!confirm('确定要取消预约吗？')) {
                return;
            }
            
            $http({
                method: 'DELETE',
                url: '/api/admin/reservations/' + reservation.Reservation_id
            }).then(function successCallback(response) {
                if (response.status === 200 && response.data.success) {
                    alert('取消预约成功');
                    $scope.loadReservations();
                } else {
                    alert(response.data.message || '取消预约失败');
                }
            }, function errorCallback(response) {
                alert('取消预约失败');
            });
        };
        
        // 格式化日期
        $scope.formatDate = function(dateStr) {
            if (!dateStr) return '-';
            var date = new Date(dateStr);
            return date.getFullYear() + '-' +
                String(date.getMonth() + 1).padStart(2, '0') + '-' +
                String(date.getDate()).padStart(2, '0');
        };
        
        $scope.loadReservations();
    }
]);

// ============================================
// 公告管理控制器
// ============================================
adminApp.controller('announcementManageCtrl', ['$scope', '$http',
    function($scope, $http) {
        $scope.announcements = [];
        $scope.loading = true;
        $scope.showAddForm = false;
        $scope.showEditForm = false;
        $scope.editingAnnouncement = null;
        
        // 加载公告列表
        $scope.loadAnnouncements = function() {
            $scope.loading = true;
            $http({
                method: 'GET',
                url: '/api/admin/announcements'
            }).then(function successCallback(response) {
                if (response.status === 200 && response.data.success) {
                    $scope.announcements = response.data.data || [];
                }
                $scope.loading = false;
            }, function errorCallback(response) {
                alert('获取公告列表失败');
                $scope.loading = false;
            });
        };
        
        // 显示添加表单
        $scope.showAddAnnouncement = function() {
            $scope.showAddForm = true;
            $scope.showEditForm = false;
            $scope.newAnnouncement = {
                title: '',
                content: ''
            };
        };
        
        // 添加公告
        $scope.addAnnouncement = function() {
            if (!$scope.newAnnouncement.title || !$scope.newAnnouncement.content) {
                alert('标题和内容不能为空');
                return;
            }
            
            $http({
                method: 'POST',
                url: '/api/admin/announcements',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: $.param($scope.newAnnouncement)
            }).then(function successCallback(response) {
                if (response.status === 200 && response.data.success) {
                    alert(response.data.message || '添加公告成功');
                    $scope.showAddForm = false;
                    $scope.loadAnnouncements();
                } else {
                    alert(response.data.message || '添加公告失败');
                }
            }, function errorCallback(response) {
                alert('添加公告失败');
            });
        };
        
        // 编辑公告
        $scope.editAnnouncement = function(announcement) {
            $scope.showEditForm = true;
            $scope.showAddForm = false;
            $scope.editingAnnouncement = angular.copy(announcement);
        };
        
        // 更新公告
        $scope.updateAnnouncement = function() {
            if (!$scope.editingAnnouncement.title || !$scope.editingAnnouncement.content) {
                alert('标题和内容不能为空');
                return;
            }
            
            var data = {
                announcementId: $scope.editingAnnouncement.Announcement_id,
                title: $scope.editingAnnouncement.Title,
                content: $scope.editingAnnouncement.Content
            };
            
            $http({
                method: 'PUT',
                url: '/api/admin/announcements/' + data.announcementId,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: $.param(data)
            }).then(function successCallback(response) {
                if (response.status === 200 && response.data.success) {
                    alert(response.data.message || '更新公告成功');
                    $scope.showEditForm = false;
                    $scope.loadAnnouncements();
                } else {
                    alert(response.data.message || '更新公告失败');
                }
            }, function errorCallback(response) {
                alert('更新公告失败');
            });
        };
        
        // 删除公告
        $scope.deleteAnnouncement = function(announcement) {
            if (!confirm('确定要删除公告"' + announcement.Title + '"吗？')) {
                return;
            }
            
            $http({
                method: 'DELETE',
                url: '/api/admin/announcements/' + announcement.Announcement_id
            }).then(function successCallback(response) {
                if (response.status === 200 && response.data.success) {
                    alert(response.data.message || '删除公告成功');
                    $scope.loadAnnouncements();
                } else {
                    alert(response.data.message || '删除公告失败');
                }
            }, function errorCallback(response) {
                alert('删除公告失败');
            });
        };
        
        // 格式化日期
        $scope.formatDate = function(dateStr) {
            if (!dateStr) return '-';
            var date = new Date(dateStr);
            return date.getFullYear() + '-' +
                String(date.getMonth() + 1).padStart(2, '0') + '-' +
                String(date.getDate()).padStart(2, '0');
        };
        
        $scope.loadAnnouncements();
    }
]);

// ============================================
// 统计页面控制器
// ============================================
adminApp.controller('statisticsCtrl', ['$scope', '$http', '$state',
    function($scope, $http, $state) {
        $scope.loading = true;
        $scope.popularBooks = [];
        $scope.studentRank = [];
        $scope.monthlyTrend = [];
        
        // 加载热门图书
        $scope.loadPopularBooks = function() {
            $http({
                method: 'GET',
                url: '/api/admin/statistics/popularBooks'
            }).then(function successCallback(response) {
                if (response.status === 200 && response.data.success) {
                    $scope.popularBooks = response.data.data || [];
                }
            }, function errorCallback(response) {
                console.error('获取热门图书失败');
            });
        };
        
        // 加载学生借阅排行
        $scope.loadStudentRank = function() {
            $http({
                method: 'GET',
                url: '/api/admin/statistics/studentRank'
            }).then(function successCallback(response) {
                if (response.status === 200 && response.data.success) {
                    $scope.studentRank = response.data.data || [];
                }
            }, function errorCallback(response) {
                console.error('获取学生借阅排行失败');
            });
        };
        
        // 查看指定图书的借阅记录
        $scope.viewBookBorrows = function(bookNum) {
            // 跳转到借阅记录管理页面，并传递图书编号参数
            $state.go('admin.seeAllBorrow', { bookNum: bookNum });
        };
        
        // 查看指定学生的借阅记录
        $scope.viewStudentBorrows = function(studentNum) {
            // 跳转到借阅记录管理页面，并传递学号参数
            $state.go('admin.seeAllBorrow', { studentNum: studentNum });
        };
        
        // 加载月度借阅趋势
        $scope.loadMonthlyTrend = function() {
            $http({
                method: 'GET',
                url: '/api/admin/statistics/monthlyBorrow'
            }).then(function successCallback(response) {
                if (response.status === 200 && response.data.success) {
                    $scope.monthlyTrend = response.data.data || [];
                }
                $scope.loading = false;
            }, function errorCallback(response) {
                console.error('获取月度借阅趋势失败');
                $scope.loading = false;
            });
        };
        
        // 初始化加载所有统计数据
        $scope.loadAllStatistics = function() {
            $scope.loading = true;
            $scope.loadPopularBooks();
            $scope.loadStudentRank();
            $scope.loadMonthlyTrend();
        };
        
        $scope.loadAllStatistics();
    }
]);

// ============================================
// 仪表盘控制器
// ============================================
adminApp.controller('dashboardCtrl', ['$scope', '$http',
    function($scope, $http) {
        $scope.loading = true;
        $scope.dashboardData = {};
        
        // 加载仪表盘数据
        $scope.loadDashboard = function() {
            $scope.loading = true;
            $http({
                method: 'GET',
                url: '/api/admin/dashboard'
            }).then(function successCallback(response) {
                if (response.status === 200 && response.data.success) {
                    $scope.dashboardData = response.data.data || {};
                }
                $scope.loading = false;
            }, function errorCallback(response) {
                console.error('获取仪表盘数据失败');
                $scope.loading = false;
            });
        };
        
        $scope.loadDashboard();
    }
]);
