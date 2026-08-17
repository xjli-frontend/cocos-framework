// /*
//  * Create Time : 2019.9.6
//  */
// /** cc.Component ts 扩展 */

import { _decorator, Component, Node } from 'cc';
import { EventDispatcher } from "../event/EventDispatcher";
import { Utils } from "../util/Utils";
import { HashMap } from '../util/HashMap';
import { Message } from '../event/MessageManager';

export class ComponentExtends extends Component {
    private _mainNodes: HashMap<string, Node> = null;;
    get mainNodes() {
        if (!this._mainNodes) {
            this._mainNodes = Utils.nodeTreeInfoLite(this.node);
        }
        return this._mainNodes;
    };

    set mainNodes(val) {
        this._mainNodes = val;
    }
    private _eventDispatcher: EventDispatcher = null;
    public get eventDispatcher(): EventDispatcher {
        if (!this._eventDispatcher) {
            this._eventDispatcher = new EventDispatcher();
        }
        return this._eventDispatcher;
    }
    // 事件是否绑定node的active
    private _isBindMessageActive: boolean = false;
    /** 绑定node active属性，即只有active为true才会响应事件 */
    bindMessageActive() {
        this._isBindMessageActive = true;
    }
    /** 解绑node active属性，无论node是否可见都会响应事件 */
    unbindMessageActive() {
        this._isBindMessageActive = false;
    }
    /**
     * 注册全局事件
     * @param event(string)      事件名
     * @param listener(function) 处理事件的侦听器函数
     * @param thisObj(object)    侦听函数绑定的this对象
     */
    public on(event: string, listener: (event: string, data: any) => void, thisObj: any) {
        this.eventDispatcher.on(event, (event, args) => {
            if (!this.isValid) {
                if (this._eventDispatcher) {
                    this._eventDispatcher.destroy();
                    this._eventDispatcher = null;
                }
                return;
            }
            if (this._isBindMessageActive) {
                if (this.node.active) {
                    listener.call(thisObj, event, args);
                }
            } else {
                listener.call(thisObj, event, args);
            }
        }, thisObj);
    }
    /**
     * 移除全局事件
     * @param event(string)      事件名
     * @param listener(function) 处理事件的侦听器函数
     * @param thisObj(object)    侦听函数绑定的this对象
     */
    public off(event: string) {
        if (this._eventDispatcher) {
            this._eventDispatcher.off(event);
        }
    }
    /** 
     * 触发全局事件 
     * @param event(string)      事件名
     * @param arg(Array)         事件参数
     */
    public dispatchEvent(event, arg = null) {
        this.eventDispatcher.dispatchEvent(event, arg);
    }
    onDestroy() {
        if (this._eventDispatcher) {
            this._eventDispatcher.destroy();
            this._eventDispatcher = null;
        }
        if (this._mainNodes) {
            this._mainNodes.clear();
            this._mainNodes = null;
        }
        Message.removeEventTarget(this);
    }
}


