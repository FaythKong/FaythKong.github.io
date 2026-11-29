(function () {

    /**
     * @description 监听滚动高度，是否显示返回顶部
     */
    function setButtonVisible(selector, visible) {
        var button = $(selector);
        if (button.data('fan-visible') === visible) return;
        button.data('fan-visible', visible);
        button.velocity('stop').velocity({opacity: visible ? 1 : 0}, {
            duration: 300,
            display: visible ? 'block' : 'none'
        });
    }

    function myCustomFn(el) {
        var topPct = el.mcs && Number(el.mcs.topPct);
        var atTop = isFinite(topPct) ? topPct <= 0 : el.mcs.top >= -2;
        var atBottom = isFinite(topPct) && topPct >= 100;
        setButtonVisible('#return-top', !atTop);
        setButtonVisible('#return-bottom', !atBottom);
    }

    /**
     * @description 阅读进度
     * @param el
     */
    function readPercent(el) {
        // console.log(el.mcs.content[0].offsetHeight);
        let percent = Math.round(-el.mcs.top / (el.mcs.content[0].offsetHeight - el.offsetHeight) * 100);
        $('.sidebar-toc-progress .progress-num').text(percent);
        $('.sidebar-toc-progress-bar').velocity('stop').velocity({width: percent + '%'}, {
            duration: 100,
            easing: 'easeInOutQuart'
        });
    }

    /**
     * @description 滚动到页面顶部
     */
    $('#return-top').on('click', function () {
        $('#content-outer').mCustomScrollbar('scrollTo', 'top', {
            scrollInertia: 1000,
            scrollEasing: 'easeInOut'
        });
    });

    $('#return-bottom').on('click', function () {
        $('#content-outer').mCustomScrollbar('scrollTo', 'bottom', {
            scrollInertia: 1000,
            scrollEasing: 'easeInOut'
        });
    });

    /**
     * @description 滚动条修饰 - jquery 插件
     */
    $('#content-outer').mCustomScrollbar({
        theme: 'minimal',
        axis: 'y', // horizontal scrollbar
        callbacks: {
            onInit: function () {
                myCustomFn(this);
            },
            whileScrolling: function () {
                myCustomFn(this);
                readPercent(this);
                findHeadPosition(this);
            },
            onScroll: function () {

            }
        }
    });
    setButtonVisible('#return-top', false);
    setButtonVisible('#return-bottom', true);
    /**
     * @description 侧边栏目录滚动条与目录跳转，pjax 切换页面后需要重新初始化
     */
    function initSidebarToc() {
        const $toc = $('#sidebar-toc-content');
        if ($toc.length && !$toc.children('.mCustomScrollBox').length) {
            $toc.mCustomScrollbar({
                theme: 'minimal',
                axis: 'y', // horizontal scrollbar
                callbacks: {}
            });
        }
        $('.sidebar-toc-content .toc-link').off('click.fan').on('click.fan', function (e) {
            e.preventDefault();
            let _id = $(this).attr('href');
            $('#content-outer').mCustomScrollbar('scrollTo', _id, {
                scrollInertia: 500
            });
        });
    }

    // $('figure.highlight').mCustomScrollbar({
    //     theme: 'minimal',
    //     axis: 'x', // horizontal scrollbar
    //     mouseWheel: {
    //         enable: false
    //     },
    //     callbacks: {}
    // });

    /**
     * @description 找到当前页面的位置，更改 active 目录
     * @param el
     */
    function findHeadPosition(el) {
        let currentId = '';
        const menuHeight = $('#menu-outer').height() + 1;
        // console.log(el.mcs);
        let list = $('#post').find('h1,h2,h3,h4,h5,h6');
        list.each(function () {
            if ($(this).offset().top <= menuHeight) {
                currentId = $(this).attr('id');
            }
        });
        $('.sidebar-toc-content .toc-link').removeClass('active');
        if (currentId === '') {
            // currentId = list[0].id;
            return;
        }
        let $this = $('.sidebar-toc-content .toc-link[href="#' + currentId + '"]');
        $this.addClass('active');
        let parents = $this.parents('.toc-child');
        if (parents.length > 0) {
            let child = null;
            parents.length > 1 ? child = parents.eq(parents.length - 1).find('.toc-child') : child = parents;
            if (child.length > 0 && child.is(':hidden')) {
                expandToc(child);
            }
            parents.eq(parents.length - 1).closest('.toc-item').siblings('.toc-item').find('.toc-child').hide();
        } else {
            if ($this.closest('.toc-item').find('.toc-child').is(':hidden')) {
                expandToc($this.closest('.toc-item').find('.toc-child'));
            }
            $this.closest('.toc-item').siblings('.toc-item').find('.toc-child').hide();
        }
    }

    /**
     * @description expand toc-item
     * @param $item
     */
    function expandToc($item) {
        // $item.show();
        $item.velocity('stop').velocity('fadeIn', {
            duration: 500,
            easing: 'easeInQuart'
        });
    }

    initSidebarToc();
    window.fanBindScroll = initSidebarToc;
}());
