import { gui } from "../gui/GUI";
import DataManage from "./DataManage";

export class ModuleManager {
    /** 数据管理类 */
    public dataMg: DataManage = null;

    constructor() {

    }

    init() {
        this.dataMg = DataManage.inst;
    }

    /** 进入大厅 */
    onEnterHall(cb?: Function) {
        gui.goHall(cb);
    }
}
