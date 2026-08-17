import { _decorator, assetManager, Button, color, isValid, Label, Node, Prefab, RichText, Size, sp, Sprite, SpriteFrame, Texture2D, Toggle, ToggleContainer, tween, UITransform, v3, Vec2, Vec3 } from 'cc';
import { LoadHelper } from "./LoadHelper";
import ScheduleComponent from '../extends/ScheduleComponent';
import { StringTarget } from '../enum/CommonEnum';

export class UiHelper {

    public static createSpriteByFrame(spriteFrame: SpriteFrame, name: string = null): Node {
        let _Node = new Node("spriteNode." + spriteFrame.name); //创建一个新节点
        if (name) {
            _Node.name = name;
        }
        let spriteCom = _Node.addComponent(Sprite); //增加精灵组件
        spriteCom.spriteFrame = spriteFrame; //设置精灵组件图片资源
        return _Node
    }

    public static async createSpriteSync(bundleName: string, path: string, onComplete?: Function) {
        const spf = await LoadHelper.loadResSync(bundleName, path, SpriteFrame) as any;
        const spriteNode = new Node("spriteNode"); //创建一个新节点
        const spriteCom = spriteNode.addComponent(Sprite);
        spriteCom.spriteFrame = spf;
        onComplete && onComplete(spriteNode);
    }

    public static createSprite(bundleName: string, path: string, onComplete?: Function) {
        LoadHelper.loadRes(bundleName, path, SpriteFrame, (spf: SpriteFrame) => {
            const sprNode = this.createSpriteByFrame(spf)
            onComplete && onComplete(sprNode)
        })
    }

    public static updateSprite(bundleName: string, path: string, spriteNode: Node, onComplete?: Function) {
        LoadHelper.loadRes(bundleName, path, SpriteFrame, (spf: SpriteFrame) => {
            if (isValid(spriteNode)) {
                const spriteCom = spriteNode.getComponent(Sprite);
                spriteCom.spriteFrame = spf;
                onComplete && onComplete(spriteNode);
            }
        })
    }

    public static createSpine(bundleName: string, path: string, animName: string, loop: boolean, isAlpha: boolean, onComplete?: Function) {
        const spineNode = new Node("spineNode"); //创建一个新节点
        spineNode.addComponent(sp.Skeleton);
        this.updateSpine(bundleName, path, spineNode, animName, loop, isAlpha, onComplete)
        return spineNode;
    }

    public static updateSpine(bundleName: string, path: string, spineNode: Node, animName: string, loop: boolean, isAlpha: boolean, onComplete?: Function) {
        LoadHelper.loadRes(bundleName, path, sp.SkeletonData, (spine: sp.SkeletonData) => {
            if (isValid(spineNode)) {
                const spineCom = spineNode.getComponent(sp.Skeleton);
                spineCom.skeletonData = spine;
                spineCom.premultipliedAlpha = isAlpha;
                spineCom.setAnimation(0, animName, loop)
                onComplete && onComplete(spineNode);
            }
        })
    }

    public static loadRemoteImage(url: string, sprNode: Node) {
        // 使用Cocos Creator的加载器加载远程图片
        assetManager.loadRemote(url, SpriteFrame, (err, spriteFrame: SpriteFrame) => {
            if (err) {
                console.error('loadRemoteImage加载失败:', err);
                return;
            }
            sprNode.getComponent(Sprite).spriteFrame = spriteFrame;
        });
    }


    public static createPrefab(bundleName: string, path: string, onComplete?: Function) {
        LoadHelper.loadRes(bundleName, path, Prefab, (prefabNode: Prefab) => {
            onComplete && onComplete(prefabNode);
        })
    }

    static destoryNode(node: Node) {
        if (isValid(node)) {
            node.active = false;
            node.destroy();
        }
    }

    static destoryAllChildren(node: Node) {
        if (isValid(node)) {
            node.children.forEach((child: Node) => {
                child.active = false;
                child.destroy();
            })
        }
    }

    static addParent(addNode: Node, parentNode: Node, zIndex?: number) {
        if (isValid(parentNode)) {
            addNode.parent = parentNode;
            if (typeof zIndex == "number") {
                addNode.setSiblingIndex(zIndex);
            }
            addNode.layer = parentNode.layer;
            return true;
        }
        return false;
    }

    public static relativeToSize(dst: Node, target: Node, size: Size) {
        let com = target.getComponent(ScheduleComponent);
        if (com == null) {
            com = target.addComponent(ScheduleComponent);
        }
        com.scheduleOnce(function () {
            if (size.width != 0) {
                dst.getComponent(UITransform).width = target.getComponent(UITransform).width + size.width;
            }
            if (size.height != 0) {
                dst.getComponent(UITransform).height = target.getComponent(UITransform).height + size.height;
            }
        });
    }

    public static updateBtnButtonTxt(btn: Node, txt: string) {
        if (!btn) return;
        let labCom = btn.getComponentInChildren(Label);
        if (labCom) {
            labCom.string = txt;
        }
    }

    public static updateLabTxt(labNode: Node, txt: string) {
        if (!labNode) return;
        let labCom = labNode.getComponent(Label);
        if (labCom) {
            labCom.string = txt;
        }
    }

    public static updateLabRichTxt(richLabNode: Node, txt: string) {
        if (!richLabNode) return;
        let labCom = richLabNode.getComponent(RichText);
        if (labCom) {
            labCom.string = txt;
        }
    }

    public static createSimpleSpriteFrame(r: number, g: number, b: number, opacity: number) {
        let buffer = Uint8Array.from([r, g, b, opacity]);

        let spriteFrame = new SpriteFrame();
        //默认一张白色纹理
        let tex = new Texture2D();
        // tex.initDefault

        // /包含 RGBA 四通道的 32 位整形像素格式：RGBA8888。 一字节8位
        tex.reset({ width: 1, height: 1, format: Texture2D.PixelFormat.RGBA8888, mipmapLevel: 0 });

        tex.uploadData(buffer, 0, 0);

        // 更新 0 级 Mipmap。
        tex.updateImage();
        spriteFrame.texture = tex;
        return spriteFrame;
    }

    public static fixSize(sp: Node, size: number, isBig: boolean = false) {
        if (size) {
            const ui = sp.getComponent(UITransform).contentSize;
            let scale_ = Math.min(size / ui.width, size / ui.height)
            if (!isBig || scale_ < 1) {
                sp.scale = v3(scale_, scale_, scale_)
            } else {
                scale_ = 1
            }
            return scale_
        }
    }

    public static setNodeGray(node: Node, isGray: boolean = true, isChild: boolean = true) {
        if (isChild) {
            const sprComs = node.getComponentsInChildren(Sprite);
            sprComs.forEach((sprCom: Sprite) => {
                sprCom.grayscale = isGray;
            })
        } else {
            const sprCom = node.getComponent(Sprite);
            if (sprCom) {
                sprCom.grayscale = isGray;
            }
        }
    }

    public static setToggleContainer(container: Node, labels: string[], types: any[], clickHander: Function, selectIdx: number = 0) {
        let containerCom = container.getComponent(ToggleContainer)
        if (containerCom == null) {
            console.error("UIEditor no set ToggleContainer Component");
            container.addComponent(ToggleContainer)
        }

        let evet_name: string = "toggle"
        let _eventCallBack = function (target: Toggle) {
            let ret = true;
            if (clickHander) {
                ret = clickHander(target.node);
            }
        }

        container.children.forEach((child, idx) => {
            let lbCom = child.getComponentInChildren(Label);
            if (lbCom && labels[idx] != null) {
                lbCom.string = labels[idx];
            }

            let hasSelect = false;
            if (types && types[idx]) {
                child["__contentType"] = types[idx];

                if (types[idx] == selectIdx) {
                    hasSelect = true;
                }
            }

            child.off(evet_name)
            child.on(evet_name, _eventCallBack);
            if (hasSelect) {
                child.getComponent(Toggle).isChecked = true;
            }
        });
    }

    static rollAction(labNode: Node, duration: number, curNum: number, finalNum: number, callback?: Function) {
        if (!isValid(labNode)) { return };
        if (!labNode.getComponent(Label)) { return };
        const t = new StringTarget();
        t.string = `${curNum}`;
        tween(t).to(duration, { string: finalNum }, {
            onUpdate: () => {
                if (isValid(labNode)) {
                    UiHelper.updateLabTxt(labNode, `${t.string}`);
                }
            }
        }).call(() => {
            callback && callback();
        }).start();
    }


}


