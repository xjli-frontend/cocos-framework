/** ---------- 全局消息事件 ----------  */
export enum MessageEnum {

    ON_SHOW = "ON_SHOW",
    ON_HIDE = "ON_hide",


    /** 进入游戏 */
    EntryGame = "EntryGame",
    /** 退出游戏 */
    BackGame = "BackGame",
    /** 暂停游戏 */
    PauseGame = "PauseGame",
    /** 恢复游戏 只是单纯的恢复暂停*/
    ResumeGame = "ResumeGame",
    /** 游戏重开 */
    GameRetry = "GameRetry",
    /** 游戏下一关 */
    GameNext = "GameNext",
    /** 游戏开始 */
    GameStart = "GameStart",
    /** 游戏复活 */
    GameRevive = "GameRevive",
    /** 游戏结束 */
    GameOver = "GameOver",
    /** 游戏通关 */
    GameSuccess = "GameSuccess",
    /** 减体力 */
    GameSubStrength = "GameSubStrength",
    /** 加体力 */
    GameAddStrength = "GameAddStrength",
    /** 掉黑洞里了 */
    GameBlackHole = "GameBlackHole",
    /** 麻将吃碰杠 */
    GameEatBumpGang = "GameEatBumpGang",
    /** 接金币*/
    GameGetGold = "GameGetGold",
    /** 接碎片*/
    GameGetPatch = "GameGetPatch ",
    /** 碰到骰子 */
    GameShaizi = "GameShaizi",
    /** 踩在麻将桌 */
    GameDeskTop = "GameDeskTop",


    /** 道具数量变更 */
    PropChangeEvent = "PropChangeEvent",
    /** 段位提升 */
    RankUpEvent = "rankUpEvent",
    /** 段位奖励领取 */
    RankAwardGetEvent = "RankAwardGetEvent",
    /** 段位奖励再次领取 */
    RankAwardAgainGetEvent = "RankAwardAgainGetEvent",
    /** 金币数量改变 */
    GoldChangeEvent = "GoldChangeEvent",
    /** 图鉴数据改变 */
    DynastyObjChangeEvent = "DynastyObjChangeEvent",
    /** 称号数据改变 */
    TitleObjChangeEvent = "TitleObjChangeEvent",



}


