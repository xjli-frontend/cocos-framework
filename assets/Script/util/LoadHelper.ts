import { _decorator, Asset, AssetManager, assetManager, SpriteFrame, Texture2D } from 'cc';
export class LoadHelper {
    static loadBoudle(bundle: string, onComplete?: Function) {
        assetManager.loadBundle(bundle, function (err: Error, bundle: AssetManager.Bundle) {
            if (err != null) {
                console.error("assetManager.loadBundle:" + bundle + " ; error====>>>" + err.message);
                return;
            }
            onComplete && onComplete(bundle)
        })
    }
    static loadRes(bundleName: string, path: string, resType: typeof Asset, onComplete: Function) {
        const bundle = assetManager.getBundle(bundleName)
        let fixext = ""
        if (resType == SpriteFrame) {
            fixext = "/spriteFrame";
        } else if (resType == Texture2D) {
            fixext = "/texture";
        }
        const cb = (_bundle_) => {
            _bundle_.load(path + fixext, resType, (err: Error, asset) => {
                if (err) {
                    console.error("bundle.load:" + path + "; error====>>>" + err.message);
                    if (onComplete) {
                        onComplete(null);
                    }
                    return;
                }

                if (onComplete) {
                    onComplete(asset);
                }
            })
        }
        if (!bundle) {
            this.loadBoudle(bundleName, cb)
        } else {
            cb(bundle);
        }
    }
    static loadResSync(bundleName: string, path: string, resType: typeof Asset) {
        let hasBundle = assetManager.getBundle(bundleName)
        if (!hasBundle) {
            let asset = new Promise<AssetManager.Bundle>((resolve) => {
                this.loadBoudle(bundleName, (bd) => {
                    if (bd) {
                        bd.load(path, resType, (err: Error, asset) => {
                            if (err) {
                                console.error("bundle.load:" + path + "; error====>>>" + err.message);
                                resolve(null)
                            } else {
                                resolve(asset)
                            }
                        })
                    }
                })
            })
            return asset;
        } else {
            let asset = new Promise<Asset>((resolve) => {
                hasBundle.load(path, resType, (err: Error, res) => {
                    if (err) {
                        resolve(null)
                    } else {
                        resolve(res)
                    }
                })
            })
            return asset;
        }
    }
}

