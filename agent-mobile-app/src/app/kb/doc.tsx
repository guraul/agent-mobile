import React, { useCallback, useEffect, useState } from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, RefreshCw } from "lucide-react-native";
import { colors, spacing } from "@/theme";
import { ScreenHeader, Text, Box, Button } from "@/components";
import { loadToken } from "@/services/auth";
import { fetchKbDoc, type KbDoc } from "@/services/memory/client";
import { KB_READ_ENABLED } from "@/config/features";
import { t, useLocale } from "@/i18n";

// KB Document Reader（v0.1.1）：Memory → Knows → Search → Result → Document 的最后一环。
// 只读（canonical = llm-wiki vault）；BFF /api/product/kb/doc/[...path] 受限读取（vault 内 + .md + 防 traversal）。


export default function KbDocScreen() {
  const router = useRouter();
  const { ref, title } = useLocalSearchParams<{ ref: string; title?: string }>();
  useLocale();
  const [doc, setDoc] = useState<KbDoc | null>(null);
  // homebase 侧把知识库关掉时（configured:false）显示「未启用」，不是错误
  const [vaultOff, setVaultOff] = useState(false);
  // 开关关闭时不要「加载中」首帧（effect 要等首帧后才跑）；开启时恢复原行为
  const [loading, setLoading] = useState(KB_READ_ENABLED);
  const [error, setError] = useState<string | null>(null);

  // 初始态 loading=true，所以挂载首次加载不需要再置 true；手动刷新走 reload。
  // 取数后用 promise 回调落地 state（effect 同步段不碰 setter）。
  const load = useCallback(() => {
    // 开关关闭时不发起任何读取（2026-12-05：先断开 llm-wiki 读取）。
    // 这里不 setState：本函数会在 effect 同步段被调用，同步改状态会触发级联渲染；
    // 关闭态 loading 初值本来就是 false（useState(KB_READ_ENABLED)），刷新路径在 reload 里收尾。
    if (!KB_READ_ENABLED) return Promise.resolve();
    if (!ref) return Promise.resolve();
    return loadToken()
      .then(() => fetchKbDoc(ref))
      .then((res) => {
        setVaultOff(!res.configured);
        setDoc(res.item);
        setError(null);
      })
      .catch((e: unknown) => {
        // 真异常要能盖掉上一次的「未启用」，否则错误被空态遮蔽
        setVaultOff(false);
        setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [ref]);

  const reload = useCallback(async () => {
    if (!KB_READ_ENABLED) return;
    setLoading(true);
    await load();
  }, [load]);

  useEffect(() => { load(); }, [load]);

  return (
    <View style={s.screen}>
      <ScreenHeader
        title="Document"
        leftIcon={ArrowLeft}
        onLeftPress={() => router.back()}
        leftAccessibilityLabel="Back"
        rightIcon={RefreshCw}
        onRightPress={reload}
        rightAccessibilityLabel="Refresh"
        testID="kb-doc-header"
      />
      <ScrollView style={s.scroll} contentContainerStyle={s.content}>
        {!KB_READ_ENABLED || vaultOff ? (
          <Box padding="sm" backgroundColor="surface.1" rounded="md" testID="kb-doc-disabled">
            <Text variant="caption" color="muted">{t("pulse.knowledge.unconfigured")}</Text>
          </Box>
        ) : error ? (
          <Box padding="sm" backgroundColor="surface.1" rounded="md" testID="kb-doc-error">
            <Text variant="caption" color="error">{error}</Text>
          </Box>
        ) : null}

        {loading && !doc ? (
          <Box padding="lg"><Text variant="body" color="muted" testID="kb-doc-loading">Loading…</Text></Box>
        ) : null}

        {doc ? (
          <>
            <Text variant="title" color="ink" testID="kb-doc-title">{doc.title || title || doc.ref}</Text>
            <Text variant="caption" color="muted" testID="kb-doc-ref">{doc.ref}</Text>
            <View style={s.body} testID="kb-doc-content">
              {doc.content.split("\n").map((line, i) =>
                line.trim() ? (
                  <Text key={i} variant="body" color="body">{line}</Text>
                ) : (
                  <View key={i} style={s.blank} />
                ),
              )}
            </View>
            <Box marginTop="sm">
              <Button variant="ghost" label="Back to search" onPress={() => router.back()} testID="kb-doc-back" />
            </Box>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  scroll: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.xs, paddingBottom: spacing.xl },
  body: { gap: spacing.xxs, marginTop: spacing.sm },
  blank: { height: spacing.sm },
});
