// 功能开关（当前只有知识库一条）
//
// 2026-12-05 用户拍板：App 侧**先断开对 llm-wiki 的读取**，但代码、接口与类型全部保留，
// 后续重连只翻这个开关，不动调用方。
//
// 为什么用环境变量而不是写死 false：重连要走一次构建，改环境变量比重写代码安全；
// 且 Expo 在打包时把它内联进 bundle，运行时没有额外开销。
//
// 默认关闭：只有显式 EXPO_PUBLIC_KB_READ_ENABLED=true 才算开。

/**
 * 纯判定函数（可测）：只有字符串 "true" 视为开启。
 * 大小写不敏感地拒绝 "1" / "TRUE" / 空串——避免不同构建环境写法不一致导致意外打开。
 */
export function parseKbReadFlag(raw: string | undefined): boolean {
  return raw === "true";
}

/** 知识库（llm-wiki）读路径总闸；默认关闭。 */
export const KB_READ_ENABLED = parseKbReadFlag(process.env.EXPO_PUBLIC_KB_READ_ENABLED);
