//     /** 带回弹效果 */
//     /** 是否是第二天 */
//     /** 倒计时字符串 */

import { _decorator, Node, Vec2, Component, Button, sys, Color, UITransform, v2, Vec3, BlockInputEvents, isValid, warn, v3, SphereCollider, Size, BoxCollider, CircleCollider2D, BoxCollider2D, RigidBody, RigidBody2D, ERigidBody2DType, Sprite, PhysicsSystem2D } from 'cc';
import { HashMap } from "./HashMap";
export enum EaseType {
    huitan,
}
export interface CountDownObj {
    isNextDaty;
    timeStr;
}

export class Utils {
    public static clone(obj: any) {
        var tempObj = JSON.stringify(obj);
        if (tempObj) {
            return JSON.parse(tempObj)
        } else {
            return tempObj;
        }
    }

    static checkNextDay(timestamp: number) {
        let currentDay = new Date().getDate();
        let currentMonth = new Date().getMonth();
        let currentYear = new Date().getFullYear();
        let preDay = new Date(timestamp).getDate();
        let preMonth = new Date(timestamp).getMonth();
        let preYear = new Date(timestamp).getFullYear();
        return currentDay > preDay || currentMonth > preMonth || currentYear > preYear;
    }

    static checkSameDay(timestamp: number) {
        let currentDay = new Date().getDate();
        let currentMonth = new Date().getMonth();
        let currentYear = new Date().getFullYear();
        let preDay = new Date(timestamp).getDate();
        let preMonth = new Date(timestamp).getMonth();
        let preYear = new Date(timestamp).getFullYear();
        return currentDay == preDay && currentMonth == preMonth && currentYear == preYear;
    }

    /** 获取把 node1移动到 node2位置后的坐标 */
    public static convertNodeSpaceAR(node1: Node, node2: Node): Vec3 {
        return node1.parent.getComponent(UITransform).convertToNodeSpaceAR(
            node2.parent.getComponent(UITransform).convertToWorldSpaceAR(node2.position)
        );
    }

    /**显示时间字符串 00:00:00 */
    public static formatTime(ms, isHour: boolean = true) {
        if (ms <= 0) {
            return `${isHour ? "00:" : ""}00:00`;
        }
        let ss = 1000;
        let mi = ss * 60;
        let hh = mi * 60;
        let dd = hh * 24;

        let hour = Math.floor(ms / hh);
        let _hour = "";
        if (hour < 10) {
            _hour = "0";
        }
        let minute = Math.floor((ms - hour * hh) / mi);
        let _minute = "";
        if (minute < 10) {
            _minute = "0";
        }
        let second = Math.floor((ms - hour * hh - minute * mi) / ss);
        let _second = "";
        if (second < 10) {
            _second = "0";
        }
        if (!isHour && hour <= 0) {
            return `${_minute}${minute}:${_second}${second}`;
        }
        return `${_hour}${hour}:${_minute}${minute}:${_second}${second}`;
    }

    /**获取当前时间戳*/
    public static getCurTime() {
        return new Date().getTime();
    }
    /**
     * 把Node当前的节点树结构根据Node命名转成一个js对象,重名的组件会覆盖，
     * Node的name不应该包含空格键，否则将跳过
     * @param node 被遍历的Node组件
     * @param obj  绑定的js对象 (可选)
     * @param level 遍历层次数 (可选)  选择合适的层级可以提升效率
     */
    public static nodeTreeInfoLite(node: Node, obj?: HashMap<string, Node>, level?: number): HashMap<string, Node> {
        let _level = level;
        if (isNaN(_level)) {
            _level = 99;
        }
        if (_level < 1) {
            return;
        }
        --_level;
        let treeInfo: HashMap<string, Node> = obj || new HashMap<string, Node>();
        let items = node.children;
        for (let i = 0; i < items.length; i++) {
            let _node = items[i];
            if (_node.name.indexOf(" ") < 0) {
                treeInfo.set(_node.name, _node);
            }
            Utils.nodeTreeInfoLite(items[i], treeInfo, _level);
        }
        return treeInfo;
    }
    /** 合并两个节点树 */
    public static mergeNodeTreeInfoLite(obj1: HashMap<string, Node>, obj2: HashMap<string, Node>): HashMap<string, Node> {
        let keys = obj2.keys();
        keys.forEach((key: string) => {
            obj1.set(key, obj2.get(key));
        });
        return obj1;
    }

    /** 距离第二天的倒计时对象
     ** isNextDaty是不是第二天timestamp不传isNextDaty为false
     ** timeStr倒计时字符串*/
    static getCountDownObj(timestamp?: number): CountDownObj {
        let currentDate = new Date().toLocaleDateString();
        let tipDate = new Date(timestamp).toLocaleDateString();
        let isNextDaty = currentDate != tipDate;
        if (!timestamp) {
            isNextDaty = false;
        }
        let hour = new Date().getHours();
        let minutes = new Date().getMinutes();
        let seconds = new Date().getSeconds();
        let cutTime = 24 * 60 * 60 * 1000 - hour * 60 * 60 * 1000 - minutes * 60 * 1000 - seconds * 1000;
        return { isNextDaty: isNextDaty, timeStr: Utils.formatTime(cutTime) };
    }
    //获取两个数之间的随机数 min ~ maxv
    public static getRandomNum(min: number, max: number) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    //通过权重随机 arr = [1,5,6,7,8]  return 数组下标
    public static randomByWeight(arr: number[]) {
        let length = arr.length;
        let sum = 0;
        for (let i = 0; i < length; i++) {
            sum += arr[i];
        }
        let randVal = Math.floor(Math.random() * sum + 1);
        let grade = 0;
        for (let i = 0; i < length; i++) {
            if (randVal <= arr[i]) {
                grade = i;
                break;
            }
            randVal -= arr[i];
        }
        return grade;
    }

    static setStorage(key: string, value) {
        if (key != "") {
            sys.localStorage.setItem(key, value);
        }
    }
    static getStorage(key) {
        if (key != "") {
            return sys.localStorage.getItem(key);
        }
    }

    static parseStorage(key) {
        try {
            const value = this.getStorage(key);
            return JSON.parse(value);
        } catch (error) {
            warn(key, "缓存为空")
        }
    }


    static clearStorage() {
        sys.localStorage.clear();
    }

    //数据转换成二进制数
    public static strToBinary(str) {
        let result = [];
        var list = str.split("");
        for (var i = 0; i < list.length; i++) {
            if (i != 0) {
                result.push(" ");
            }
            let item = list[i];
            let binaryStr = item.charCodeAt().toString(2);
            result.push(binaryStr);
        }
        return result.join("");
    }
    //二进制数据转换成字符串
    public static BinaryToStr(str) {
        var result = [];
        var list = str.split(" ");
        for (var i = 0; i < list.length; i++) {
            var item = list[i];
            var asciiCode = parseInt(item, 2);
            var charValue = String.fromCharCode(asciiCode);
            result.push(charValue);
        }
        return result.join("");
    }

    public static GetNode<T extends Component>(parent: Node, nodeName: string, type: { prototype: T }): T;
    public static GetNode<T extends Component>(parent: Component, nodeName: string, type: { prototype: T }): T;
    public static GetNode(parent: Component, nodeName: string, type: string): any;
    public static GetNode(parent: Node, nodeName: string): Node;
    public static GetNode<T extends Node>(parent: Node, nodeName: string, type: { prototype: T }): T;
    public static GetNode(parent: any, nodeName: string, type: any = null): any {
        if (parent != null && parent.isValid) {
            let p = null;
            if (parent instanceof Node) {
                p = parent;
            } else {
                p = parent.node;
            }

            let child = this._GetNode(p, nodeName);
            if (child != null && child.isValid) {
                if (type != null && type != Node) {
                    return child.getComponent(type);
                }
                return child;
            }
        }

        return null;
    }
    private static _GetNode(node: Node, nodeName: string): Node {
        if (node != null && node.isValid) {
            if (node.name == nodeName) {
                return node;
            }

            for (let index = 0; index < node.children.length; index++) {
                const child = node.children[index];
                let result = this._GetNode(child, nodeName);
                if (result != null) {
                    return result;
                }
            }
        }

        return null;
    }
    public static FixedNodeSwallow(node: Node, swallow: boolean = true) {
        if (node["_touchListener"]) {
            node["_touchListener"].setSwallowTouches(swallow);
        }
    }
    /**
    * 节流函数 ---- 多次点击后，每次间隔[interval]毫秒后执行
    * @param func 点击后执行函数（最好传入一个箭头函数）
    * @param interval 节流时间
    */
    static throttle(func: Function, interval: number) {
        let lastTime = 0;
        const _throttle = (...args) => {
            const nowTime = Date.now();
            // 当前间隔时间
            const restTime = nowTime - lastTime;
            if (restTime - interval >= 0) {
                // 记录最后一次执行时间戳
                lastTime = nowTime;
                // 执行函数
                return func.apply(this, args);
            }
            return false;
        }

        return _throttle;
    }
    /**
     * Layer点击穿透
     * @param node 
     * @param need 
     */
    static FixedBlockInputEvents(node: Node, need: boolean) {
        if (!node.isValid) {
            return;
        }
        let com = node.getComponent(BlockInputEvents);
        if (com == null) {
            com = node.addComponent(BlockInputEvents);
        }

        com.enabled = need;
    }
    static fixedClick(node: Node, callback: (btn: Button, ext: object | string, args: object) => void | boolean, params?: { ext?: object | string, scale?: number, delay?: number, swallow?: boolean, interval?: number, click_effect?: string }) {
        if (!(node instanceof Node)) {
            return;
        }

        if (!isValid(node, true)) {
            console.error("当前绑定点击事件节点已被销毁");
            return;
        }

        // 绑定button组件
        let btnComp = node.getComponent(Button)
        if (!btnComp) {
            btnComp = node.addComponent(Button);
        }
        params = params || {};
        const scale = params.scale || 1.05
        const sdelay = params.delay || 0.05
        const ext = params.ext;
        const swallow = params.swallow != undefined ? params.swallow : true;
        const interval = params.interval || 300;
        btnComp.transition = Button.Transition.SCALE;
        btnComp.zoomScale = scale;
        btnComp.duration = sdelay;
        btnComp.interactable = true;

        // const effect: string = params.click_effect ? params.click_effect : sd.newAudioName.button_normal;

        if (interval > 0) {
            callback = Utils.throttle(callback, interval);
        }

        // 注册点击事件监听
        node.off("click");
        const clickCallback = (btn: Button, args?: object) => {
            // 播放点击音效
            // toDo：
            // 节点被销毁后，就不再响应点击事件
            if (!isValid(node, true)) {
                return;
            }
            const ret = callback(btn, ext, args);
        }
        node.on('click', clickCallback);
    }
    /**
     * 取消点击事件
     * @param node 
     * @returns 
     */
    public static fixedClickCancel(node: Node) {
        const btnComp = node.getComponent(Button);
        if (!btnComp) {
            warn("当前绑定节点取消点击类型错误");
            return;
        }
        // 注册点击事件监听取消
        node.off("click");

        btnComp.interactable = false;

    }
    /**
     * 禁用点击事件，但不取消注册
     * @param node 
     * @param enable 
     * @returns 
     */
    static fixedClickEnable(node: Node, enable: boolean, isGray: boolean = false) {
        const btnComp = node.getComponent(Button);
        if (!btnComp) {
            warn("当前绑定节点取消点击类型错误");
            return;
        }
        btnComp.interactable = enable;
        const spr = node.getComponent(Sprite);
        if (spr) {
            if (enable) {
                spr.grayscale = false;
            } else {
                if (isGray) {
                    spr.grayscale = true;
                } else {
                    spr.grayscale = false;
                }
            }
        }
    }

    /**
     * 以某点为圆心，生成圆周上等分点的坐标
     *
     * @param {number} r 半径
     * @param {cc.Vec2} pos 圆心坐标
     * @param {number} count 等分点数量
     * @param {number} [randomScope=80] 等分点的随机波动范围
     * @returns {cc.Vec2[]} 返回等分点坐标
     */
    static getCirclePoints(r: number, pos: Vec2, count: number, randomScope: number = 60): Vec2[] {
        let points = [];
        let radians = (Math.PI / 180) * Math.round(360 / count);
        for (let i = 0; i < count; i++) {
            let x = pos.x + r * Math.sin(radians * i);
            let y = pos.y + r * Math.cos(radians * i);
            points.unshift(v3(x + Math.random() * randomScope, y + Math.random() * randomScope, 0));
        }
        return points;
    }

    static addRigidBoby(target: Node, isListener: boolean, group: number = 1, type: ERigidBody2DType) {
        if (!PhysicsSystem2D.PHYSICS_BOX2D) {
            return;
        }
        let rigidBody2D = target.getComponent(RigidBody2D);
        if (!rigidBody2D) {
            rigidBody2D = target.addComponent(RigidBody2D);
        }
        rigidBody2D.group = group;
        rigidBody2D.type = type;
        rigidBody2D.enabledContactListener = isListener;
        rigidBody2D.gravityScale = 0;
    }

}


