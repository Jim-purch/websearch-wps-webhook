'use client'

import { useState, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { useTheme } from '@/contexts/ThemeContext'
import { MCPConfigDrawer } from '@/components/tokens/MCPConfigDrawer'
import {
    DEMO_TOKENS,
    DEMO_SHEETS,
    DEMO_COLUMNS,
    SAMPLE_BATCH_OES,
    runDemoCriteriaSearch,
    runDemoBatchSearch,
    exportDemoResultsToExcel,
    type DemoColumnKey,
    type DemoCriteriaCondition,
    type DemoMatchOp,
    type DemoSheetResult,
} from '@/lib/demo-data'

type SearchMode = 'criteria' | 'batch'
type SortDirection = 'asc' | 'desc' | null

function createCondition(
    column: DemoColumnKey = 'OE号',
    op: DemoMatchOp = 'Contains',
    value = ''
): DemoCriteriaCondition {
    return {
        id: `cond-${Math.random().toString(36).slice(2, 9)}`,
        column,
        op,
        value,
        clean: true,
    }
}

export default function DemoSandboxPage() {
    const { theme, toggleTheme } = useTheme()

    // Step 1 & 2: Selected Tokens & Sheets
    const [selectedTokenIds, setSelectedTokenIds] = useState<string[]>(() =>
        DEMO_TOKENS.map((t) => t.id)
    )
    const [selectedSheetIds, setSelectedSheetIds] = useState<string[]>(() =>
        DEMO_SHEETS.map((s) => s.id)
    )

    // Step 3: Column visibility
    const [visibleColumns, setVisibleColumns] = useState<DemoColumnKey[]>([...DEMO_COLUMNS])

    // Step 4: Search mode & state
    const [searchMode, setSearchMode] = useState<SearchMode>('criteria')
    const [conditions, setConditions] = useState<DemoCriteriaCondition[]>(() => [
        { id: 'cond-init-1', column: '品牌', op: 'Equals', value: 'Bosch', clean: true },
        { id: 'cond-init-2', column: '配件名称', op: 'Contains', value: '刹车', clean: true },
    ])
    const [batchInput, setBatchInput] = useState<string>('')
    const [batchTargetColumn, setBatchTargetColumn] = useState<DemoColumnKey>('OE号')
    const [batchOp, setBatchOp] = useState<DemoMatchOp>('Equals')
    const [batchClean, setBatchClean] = useState<boolean>(true)
    const [showNotFoundRows, setShowNotFoundRows] = useState<boolean>(true)

    // Results & UI state
    const [results, setResults] = useState<DemoSheetResult[]>(() =>
        runDemoCriteriaSearch(DEMO_SHEETS, [
            { id: 'init-1', column: '品牌', op: 'Equals', value: 'Bosch', clean: true },
            { id: 'init-2', column: '配件名称', op: 'Contains', value: '刹车', clean: true },
        ])
    )
    const [lastLatencyMs, setLastLatencyMs] = useState<number>(2)
    const [collapsedSheets, setCollapsedSheets] = useState<Record<string, boolean>>({})
    const [sortBySheet, setSortBySheet] = useState<
        Record<string, { col: DemoColumnKey | null; dir: SortDirection }>
    >({})
    const [isExporting, setIsExporting] = useState<boolean>(false)
    const [isMcpOpen, setIsMcpOpen] = useState<boolean>(false)
    const [toastMessage, setToastMessage] = useState<string | null>(null)

    const showToast = useCallback((msg: string) => {
        setToastMessage(msg)
        setTimeout(() => {
            setToastMessage((prev) => (prev === msg ? null : prev))
        }, 2400)
    }, [])

    const selectedTokens = useMemo(
        () => DEMO_TOKENS.filter((t) => selectedTokenIds.includes(t.id)),
        [selectedTokenIds]
    )

    const availableSheets = useMemo(
        () => DEMO_SHEETS.filter((s) => selectedTokenIds.includes(s.tokenId)),
        [selectedTokenIds]
    )

    const activeSheets = useMemo(
        () => availableSheets.filter((s) => selectedSheetIds.includes(s.id)),
        [availableSheets, selectedSheetIds]
    )

    const toggleToken = (tokenId: string) => {
        setSelectedTokenIds((prev) => {
            const exists = prev.includes(tokenId)
            const next = exists ? prev.filter((id) => id !== tokenId) : [...prev, tokenId]
            if (!exists) {
                const tokenSheetIds = DEMO_SHEETS.filter((s) => s.tokenId === tokenId).map((s) => s.id)
                setSelectedSheetIds((prevSheets) =>
                    Array.from(new Set([...prevSheets, ...tokenSheetIds]))
                )
            }
            return next
        })
    }

    const toggleSheet = (sheetId: string) => {
        setSelectedSheetIds((prev) =>
            prev.includes(sheetId) ? prev.filter((id) => id !== sheetId) : [...prev, sheetId]
        )
    }

    const toggleColumn = (col: DemoColumnKey) => {
        setVisibleColumns((prev) => {
            if (prev.includes(col)) {
                if (prev.length <= 1) {
                    showToast('至少保留一列用于显示与导出')
                    return prev
                }
                return prev.filter((c) => c !== col)
            }
            return DEMO_COLUMNS.filter((c) => prev.includes(c) || c === col)
        })
    }

    const handleCriteriaSearch = useCallback(
        (overrideConditions?: DemoCriteriaCondition[]) => {
            if (activeSheets.length === 0) {
                showToast('请先在上方至少选择一个数据表')
                return
            }
            const t0 = performance.now()
            const nextResults = runDemoCriteriaSearch(activeSheets, overrideConditions ?? conditions)
            const elapsed = Math.max(1, Math.round(performance.now() - t0))
            setResults(nextResults)
            setLastLatencyMs(elapsed)
            setCollapsedSheets({})
        },
        [activeSheets, conditions, showToast]
    )

    const handleBatchSearch = useCallback(
        (overrideInput?: string) => {
            if (activeSheets.length === 0) {
                showToast('请先在上方至少选择一个数据表')
                return
            }
            const text = overrideInput ?? batchInput
            if (!text.trim()) {
                showToast('请先输入件号列表，或点击「填入示例批量件号」')
                return
            }
            const t0 = performance.now()
            const nextResults = runDemoBatchSearch(
                activeSheets,
                text,
                batchTargetColumn,
                batchOp,
                batchClean
            )
            const elapsed = Math.max(1, Math.round(performance.now() - t0))
            setResults(nextResults)
            setLastLatencyMs(elapsed)
            setCollapsedSheets({})
        },
        [activeSheets, batchInput, batchTargetColumn, batchOp, batchClean, showToast]
    )

    const handleApplyQuickFilter = (preset: {
        label: string
        conds: Array<{ column: DemoColumnKey; op: DemoMatchOp; value: string }>
    }) => {
        const nextConds = preset.conds.map((c) => createCondition(c.column, c.op, c.value))
        setSearchMode('criteria')
        setConditions(nextConds)
        handleCriteriaSearch(nextConds)
        showToast(`已应用示例筛选：${preset.label}`)
    }

    const handleFillSampleBatch = () => {
        const sampleText = SAMPLE_BATCH_OES.join('\n')
        setSearchMode('batch')
        setBatchTargetColumn('OE号')
        setBatchOp('Equals')
        setBatchClean(true)
        setShowNotFoundRows(true)
        setBatchInput(sampleText)
        const t0 = performance.now()
        const targetSheets = activeSheets.length > 0 ? activeSheets : DEMO_SHEETS
        const nextResults = runDemoBatchSearch(targetSheets, sampleText, 'OE号', 'Equals', true)
        setResults(nextResults)
        setLastLatencyMs(Math.max(1, Math.round(performance.now() - t0)))
        setCollapsedSheets({})
        showToast('已填入 7 个示例件号并完成跨表批量检索（含 2 个未命中演示）')
    }

    const handleExportAll = async () => {
        if (results.length === 0) {
            showToast('请先执行搜索后再导出')
            return
        }
        setIsExporting(true)
        try {
            await exportDemoResultsToExcel(results, visibleColumns, showNotFoundRows, '云表格沙盒搜索结果')
            showToast('✅ 已生成并下载 .xlsx 文件')
        } catch (err) {
            showToast(err instanceof Error ? err.message : '导出失败')
        } finally {
            setIsExporting(false)
        }
    }

    const handleExportSingle = async (res: DemoSheetResult) => {
        setIsExporting(true)
        try {
            await exportDemoResultsToExcel([res], visibleColumns, showNotFoundRows, res.sheetName)
            showToast(`✅ 已导出「${res.sheetName}」为 .xlsx`)
        } catch (err) {
            showToast(err instanceof Error ? err.message : '导出失败')
        } finally {
            setIsExporting(false)
        }
    }

    const handleCopyCell = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text)
            showToast(`已复制：${text}`)
        } catch {
            showToast('复制失败，请手动复制')
        }
    }

    const handleSortColumn = (sheetId: string, col: DemoColumnKey) => {
        setSortBySheet((prev) => {
            const current = prev[sheetId]
            if (!current || current.col !== col) {
                return { ...prev, [sheetId]: { col, dir: 'asc' } }
            }
            if (current.dir === 'asc') {
                return { ...prev, [sheetId]: { col, dir: 'desc' } }
            }
            return { ...prev, [sheetId]: { col: null, dir: null } }
        })
    }

    const summaryStats = useMemo(() => {
        const totalRows = results.reduce((sum, r) => sum + r.rows.length, 0)
        const sheetsWithHits = results.filter((r) => r.rows.length > 0).length
        const batchUniqueQueries = results[0]?.allQueryItems?.length ?? 0
        const batchMatchedAcrossAny =
            results[0]?.mode === 'batch'
                ? new Set(results.flatMap((r) => r.matchedQueryIds || [])).size
                : 0
        return {
            totalRows,
            sheetsWithHits,
            totalSheets: results.length,
            batchUniqueQueries,
            batchMatchedAcrossAny,
            batchNotFoundAcrossAll: Math.max(0, batchUniqueQueries - batchMatchedAcrossAny),
        }
    }, [results])

    const batchLineCount = useMemo(
        () =>
            batchInput
                .split(/[\n,\t]+/)
                .map((v) => v.trim())
                .filter(Boolean).length,
        [batchInput]
    )

    return (
        <div className="min-h-screen flex flex-col">
            {/* 顶部沙盒提示横幅 */}
            <div className="bg-gradient-to-r from-[#f59e0b]/20 via-[#667eea]/20 to-[#764ba2]/20 border-b border-[rgba(234,179,8,0.35)] backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs sm:text-sm">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-[#eab308]/20 text-[#eab308] border border-[#eab308]/40 shrink-0">
                            SANDBOX
                        </span>
                        <span className="text-[var(--foreground)] font-medium">
                            当前为公开演示沙盒模式（内置模拟云表格配件数据，所有检索与导出均在本地模拟执行）
                        </span>
                    </div>
                    <Link
                        href="/login"
                        className="text-xs sm:text-sm font-semibold px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white hover:opacity-90 transition-all shadow-sm shrink-0"
                    >
                        🔐 前往登录完整版 →
                    </Link>
                </div>
            </div>

            {/* 顶部导航栏 */}
            <header className="header">
                <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xl font-bold text-white flex items-center gap-2">
                        <span>🔐</span>
                        <span>云表格快速查找</span>
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 text-white font-medium">
                        Interactive Demo
                    </span>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => setIsMcpOpen(true)}
                        className="px-3.5 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white text-sm font-medium transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                        <span>🤖</span>
                        <span>生成 MCP 配置</span>
                    </button>
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-all cursor-pointer"
                        title={theme === 'dark' ? '切换为浅色主题' : '切换为深色主题'}
                        aria-label="切换主题"
                    >
                        {theme === 'dark' ? '☀️' : '🌙'}
                    </button>
                </div>
            </header>

            {/* 主体内容 */}
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
                {/* 页面标题 & 核心快捷操作 */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
                            <span>📦</span>
                            <span>跨云表格件号快速查找</span>
                        </h1>
                        <p className="text-sm text-[var(--text-muted)] mt-1">
                            一站式聚合 WPS 智能表格与 Google Sheets，体验跨表多条件 AND 过滤、批量件号比对、真实 Excel 导出与 AI MCP 配置生成
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={handleFillSampleBatch}
                            className="btn-batch text-xs sm:text-sm px-3.5 py-2 flex items-center gap-1.5"
                        >
                            <span>✨</span>
                            <span>一键体验批量件号检索</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsMcpOpen(true)}
                            className="btn-secondary text-xs sm:text-sm px-3.5 py-2 flex items-center gap-1.5"
                        >
                            <span>🤖</span>
                            <span>生成 MCP 配置</span>
                        </button>
                    </div>
                </div>

                {/* 步骤 1 & 2：模拟云表格 Token 与数据表选择 */}
                <section className="card p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                            <span>🔑</span>
                            <span>步骤 1: 选择云表格数据源（Token）与工作表</span>
                        </h2>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedTokenIds(DEMO_TOKENS.map((t) => t.id))
                                    setSelectedSheetIds(DEMO_SHEETS.map((s) => s.id))
                                }}
                                className="btn-secondary text-xs py-1 px-2.5"
                            >
                                全选数据源
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsMcpOpen(true)}
                                className="text-xs py-1 px-2.5 rounded-lg border border-[#667eea]/40 bg-[#667eea]/10 text-[#667eea] hover:bg-[#667eea]/20 transition-colors font-medium cursor-pointer"
                            >
                                🤖 为已选 Token 生成 MCP JSON
                            </button>
                        </div>
                    </div>

                    {/* Token 卡片 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {DEMO_TOKENS.map((token) => {
                            const isSelected = selectedTokenIds.includes(token.id)
                            const isGSheet = token.webhook_url?.startsWith('gsheet://')
                            const tokenSheets = DEMO_SHEETS.filter((s) => s.tokenId === token.id)
                            const totalRows = tokenSheets.reduce((sum, s) => sum + s.rows.length, 0)

                            return (
                                <div
                                    key={token.id}
                                    className={`rounded-xl border p-3.5 transition-all ${
                                        isSelected
                                            ? 'border-[#eab308] bg-[rgba(234,179,8,0.08)] shadow-sm'
                                            : 'border-[var(--border)] bg-[var(--bg-tertiary)] opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <div
                                        className="flex items-start gap-2.5 cursor-pointer"
                                        onClick={() => toggleToken(token.id)}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            readOnly
                                            className="accent-[#eab308] mt-1 w-4 h-4 pointer-events-none"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-base">{isGSheet ? '📗' : '📘'}</span>
                                                <span className="font-semibold text-sm">{token.name}</span>
                                                <span
                                                    className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                                                        isGSheet
                                                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                                            : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                                                    }`}
                                                >
                                                    {tokenSheets.length} 张表 · {totalRows} 条模拟记录
                                                </span>
                                            </div>
                                            <p className="text-xs text-[var(--text-muted)] mt-1">
                                                {token.description}
                                            </p>
                                        </div>
                                    </div>

                                    {/* 子工作表选择 */}
                                    {isSelected && (
                                        <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex flex-wrap gap-2">
                                            {tokenSheets.map((sheet) => {
                                                const sheetActive = selectedSheetIds.includes(sheet.id)
                                                return (
                                                    <button
                                                        key={sheet.id}
                                                        type="button"
                                                        onClick={() => toggleSheet(sheet.id)}
                                                        className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                                                            sheetActive
                                                                ? 'border-[#667eea] bg-[#667eea]/15 text-[var(--foreground)] font-medium'
                                                                : 'border-[var(--border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[#667eea]/50'
                                                        }`}
                                                        title={sheet.description}
                                                    >
                                                        <span>{sheetActive ? '☑️' : '⬜'}</span>
                                                        <span>{sheet.sheetName}</span>
                                                        <span className="opacity-65">({sheet.rows.length})</span>
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </section>

                {/* 步骤 2：搜索面板（多条件 AND / 批量件号）+ 列显示控制 */}
                <section className="card p-5 space-y-5">
                    {/* 模式切换标签栏 */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setSearchMode('criteria')}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                                    searchMode === 'criteria'
                                        ? 'gradient-primary text-white shadow-md'
                                        : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border)] hover:text-[var(--foreground)]'
                                }`}
                            >
                                <span>🔍</span>
                                <span>多条件 AND 跨表搜索</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setSearchMode('batch')}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                                    searchMode === 'batch'
                                        ? 'bg-gradient-to-r from-[#3b82f6] to-[#2563eb] text-white shadow-md'
                                        : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border)] hover:text-[var(--foreground)]'
                                }`}
                            >
                                <span>⚡</span>
                                <span>批量件号粘贴搜索</span>
                            </button>
                        </div>

                        <div className="text-xs text-[var(--text-muted)]">
                            已选目标工作表：
                            <span className="font-semibold text-[#eab308] ml-1">
                                {activeSheets.length} / {DEMO_SHEETS.length}
                            </span>
                        </div>
                    </div>

                    {/* 模式 A：多条件 AND 搜索 */}
                    {searchMode === 'criteria' && (
                        <div className="space-y-4">
                            {/* 快速示例 Chips */}
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs text-[var(--text-muted)]">快速体验组合条件：</span>
                                {[
                                    {
                                        label: 'Bosch + 刹车',
                                        conds: [
                                            { column: '品牌' as DemoColumnKey, op: 'Equals' as DemoMatchOp, value: 'Bosch' },
                                            { column: '配件名称' as DemoColumnKey, op: 'Contains' as DemoMatchOp, value: '刹车' },
                                        ],
                                    },
                                    {
                                        label: 'OE 前缀 1K0',
                                        conds: [
                                            { column: 'OE号' as DemoColumnKey, op: 'BeginWith' as DemoMatchOp, value: '1K0' },
                                        ],
                                    },
                                    {
                                        label: 'Brembo + 宝马',
                                        conds: [
                                            { column: '品牌' as DemoColumnKey, op: 'Equals' as DemoMatchOp, value: 'Brembo' },
                                            { column: '适配车型' as DemoColumnKey, op: 'Contains' as DemoMatchOp, value: '宝马' },
                                        ],
                                    },
                                    {
                                        label: '汉堡仓 (HAM) 现货',
                                        conds: [
                                            { column: '所在仓库' as DemoColumnKey, op: 'Contains' as DemoMatchOp, value: '汉堡' },
                                        ],
                                    },
                                    {
                                        label: '查看全部 56 条数据',
                                        conds: [
                                            { column: 'OE号' as DemoColumnKey, op: 'Contains' as DemoMatchOp, value: '' },
                                        ],
                                    },
                                ].map((preset) => (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => handleApplyQuickFilter(preset)}
                                        className="text-xs px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--bg-tertiary)] hover:border-[#667eea] hover:bg-[var(--hover-bg)] transition-colors cursor-pointer"
                                    >
                                        ✨ {preset.label}
                                    </button>
                                ))}
                            </div>

                            {/* 条件行列表 */}
                            <div className="space-y-2.5">
                                {conditions.map((cond, idx) => (
                                    <div
                                        key={cond.id}
                                        className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-3 rounded-xl border border-[var(--border)] bg-[var(--bg-tertiary)]"
                                    >
                                        <div className="sm:col-span-1 text-xs font-bold text-[#667eea] text-center">
                                            {idx === 0 ? 'WHERE' : 'AND'}
                                        </div>
                                        <div className="sm:col-span-3">
                                            <select
                                                value={cond.column}
                                                onChange={(e) =>
                                                    setConditions((prev) =>
                                                        prev.map((c) =>
                                                            c.id === cond.id
                                                                ? { ...c, column: e.target.value as DemoColumnKey }
                                                                : c
                                                        )
                                                    )
                                                }
                                                className="input text-sm py-2"
                                            >
                                                {DEMO_COLUMNS.map((col) => (
                                                    <option key={col} value={col}>
                                                        {col}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="sm:col-span-3">
                                            <select
                                                value={cond.op}
                                                onChange={(e) =>
                                                    setConditions((prev) =>
                                                        prev.map((c) =>
                                                            c.id === cond.id
                                                                ? { ...c, op: e.target.value as DemoMatchOp }
                                                                : c
                                                        )
                                                    )
                                                }
                                                className="input text-sm py-2"
                                            >
                                                <option value="Contains">包含 (Contains)</option>
                                                <option value="Equals">精确等于 (Equals)</option>
                                                <option value="BeginWith">前缀匹配 (BeginWith)</option>
                                            </select>
                                        </div>
                                        <div className="sm:col-span-4">
                                            <input
                                                type="text"
                                                value={cond.value}
                                                onChange={(e) =>
                                                    setConditions((prev) =>
                                                        prev.map((c) =>
                                                            c.id === cond.id ? { ...c, value: e.target.value } : c
                                                        )
                                                    )
                                                }
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault()
                                                        handleCriteriaSearch()
                                                    }
                                                }}
                                                placeholder={`输入 ${cond.column} 关键字（留空则返回全部）`}
                                                className="input text-sm py-2"
                                            />
                                        </div>
                                        <div className="sm:col-span-1 flex items-center justify-end gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setConditions((prev) =>
                                                        prev.map((c) =>
                                                            c.id === cond.id ? { ...c, clean: !c.clean } : c
                                                        )
                                                    )
                                                }
                                                className={`text-[11px] px-2 py-1 rounded border transition-colors cursor-pointer ${
                                                    cond.clean
                                                        ? 'border-[#eab308] bg-[#eab308]/15 text-[#eab308]'
                                                        : 'border-[var(--border)] text-[var(--text-muted)]'
                                                }`}
                                                title="忽略横杠、标点符号与多余空格"
                                            >
                                                {cond.clean ? '过滤' : '原始'}
                                            </button>
                                            {conditions.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setConditions((prev) => prev.filter((c) => c.id !== cond.id))
                                                    }
                                                    className="text-xs px-2 py-1 rounded text-[var(--text-muted)] hover:text-[#ef4444] hover:bg-red-500/10 transition-colors cursor-pointer"
                                                    title="删除条件"
                                                >
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setConditions((prev) => [...prev, createCondition('适配车型', 'Contains', '')])}
                                    className="btn-secondary text-xs py-1.5 px-3"
                                >
                                    + 添加 AND 条件
                                </button>

                                <div className="flex flex-wrap items-center gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => handleCriteriaSearch()}
                                        className="btn-primary text-sm px-5 py-2 flex items-center gap-1.5"
                                    >
                                        <span>🔍</span>
                                        <span>执行跨表搜索</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleExportAll}
                                        disabled={isExporting || results.length === 0}
                                        className="btn-export text-sm px-4 py-2 flex items-center gap-1.5"
                                    >
                                        <span>📤</span>
                                        <span>{isExporting ? '导出中...' : '导出 .xlsx'}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 模式 B：批量件号搜索 */}
                    {searchMode === 'batch' && (
                        <div className="space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-3">
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-xs text-[var(--text-muted)]">匹配列：</span>
                                        <select
                                            value={batchTargetColumn}
                                            onChange={(e) => setBatchTargetColumn(e.target.value as DemoColumnKey)}
                                            className="input text-xs py-1 px-2.5 w-auto"
                                        >
                                            {DEMO_COLUMNS.map((col) => (
                                                <option key={col} value={col}>
                                                    {col}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <span className="text-xs text-[var(--text-muted)]">匹配方式：</span>
                                        <select
                                            value={batchOp}
                                            onChange={(e) => setBatchOp(e.target.value as DemoMatchOp)}
                                            className="input text-xs py-1 px-2.5 w-auto"
                                        >
                                            <option value="Equals">精确 (Equals)</option>
                                            <option value="Contains">包含 (Contains)</option>
                                            <option value="BeginWith">前缀 (BeginWith)</option>
                                        </select>
                                    </div>

                                    <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={batchClean}
                                            onChange={(e) => setBatchClean(e.target.checked)}
                                            className="accent-[#eab308]"
                                        />
                                        <span title="自动忽略件号中的横杠、空格与标点，如 0446533450 可匹配 04465-33450">
                                            过滤标点/空格
                                        </span>
                                    </label>

                                    <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={showNotFoundRows}
                                            onChange={(e) => setShowNotFoundRows(e.target.checked)}
                                            className="accent-[#eab308]"
                                        />
                                        <span>显示未查找到占位行</span>
                                    </label>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleFillSampleBatch}
                                    className="text-xs px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#f59e0b] to-[#eab308] text-black font-semibold hover:opacity-90 transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                                >
                                    <span>✨</span>
                                    <span>填入示例批量件号</span>
                                </button>
                            </div>

                            <div className="space-y-1.5">
                                <textarea
                                    value={batchInput}
                                    onChange={(e) => setBatchInput(e.target.value)}
                                    rows={5}
                                    placeholder={`请粘贴需要批量检索的件号列表（每行一个，也支持从 Excel 直接粘贴整列）。\n例如：\n1K0698151F\n0446533450\n34116858652`}
                                    className="input font-mono text-sm resize-y min-h-[110px]"
                                />
                                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                                    <span>
                                        提示：支持去标点模糊容错（如输入 <code className="code-inline">0446533450</code> 可自动命中 <code className="code-inline">04465-33450</code>）
                                    </span>
                                    <span>已输入 {batchLineCount} 个件号</span>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => handleBatchSearch()}
                                    className="btn-batch text-sm px-5 py-2 flex items-center gap-1.5"
                                >
                                    <span>⚡</span>
                                    <span>执行批量件号检索</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleExportAll}
                                    disabled={isExporting || results.length === 0}
                                    className="btn-export text-sm px-4 py-2 flex items-center gap-1.5"
                                >
                                    <span>📤</span>
                                    <span>{isExporting ? '导出中...' : '导出 .xlsx'}</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* 列显示控制条 */}
                    <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--text-muted)] mr-1">
                            👁️ 显示/导出列控制：
                        </span>
                        {DEMO_COLUMNS.map((col) => {
                            const active = visibleColumns.includes(col)
                            return (
                                <button
                                    key={col}
                                    type="button"
                                    onClick={() => toggleColumn(col)}
                                    className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                                        active
                                            ? 'border-[#667eea] bg-[#667eea]/15 text-[var(--foreground)] font-medium'
                                            : 'border-[var(--border)] text-[var(--text-muted)] line-through opacity-55 hover:opacity-90'
                                    }`}
                                >
                                    {col}
                                </button>
                            )
                        })}
                        {visibleColumns.length < DEMO_COLUMNS.length && (
                            <button
                                type="button"
                                onClick={() => setVisibleColumns([...DEMO_COLUMNS])}
                                className="text-xs text-[#667eea] hover:underline ml-1 cursor-pointer"
                            >
                                恢复全部列
                            </button>
                        )}
                    </div>
                </section>

                {/* 结果概览栏 */}
                <section className="flex flex-wrap items-center justify-between gap-3 px-1">
                    <div className="flex flex-wrap items-center gap-2.5 text-sm">
                        <span className="font-semibold flex items-center gap-1.5">
                            <span>📊</span>
                            <span>检索结果</span>
                        </span>
                        <span className="badge badge-success">
                            共命中 {summaryStats.totalRows} 条记录
                        </span>
                        <span className="badge bg-[#667eea]/15 text-[#667eea]">
                            覆盖 {summaryStats.sheetsWithHits} / {summaryStats.totalSheets} 张工作表
                        </span>
                        {results[0]?.mode === 'batch' && (
                            <span className="badge badge-warning">
                                批量命中 {summaryStats.batchMatchedAcrossAny} / {summaryStats.batchUniqueQueries} 个件号
                                {summaryStats.batchNotFoundAcrossAll > 0 &&
                                    `（${summaryStats.batchNotFoundAcrossAll} 个全表未命中）`}
                            </span>
                        )}
                        <span className="text-xs text-[var(--text-muted)]">
                            耗时 {lastLatencyMs} ms（本地模拟）
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        {results[0]?.mode === 'batch' && (
                            <label className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] cursor-pointer select-none px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card-bg)]">
                                <input
                                    type="checkbox"
                                    checked={showNotFoundRows}
                                    onChange={(e) => setShowNotFoundRows(e.target.checked)}
                                    className="accent-[#eab308]"
                                />
                                <span>显示未命中占位行</span>
                            </label>
                        )}
                        <button
                            type="button"
                            onClick={handleExportAll}
                            disabled={isExporting || results.length === 0}
                            className="btn-export text-xs px-3.5 py-1.5 flex items-center gap-1.5"
                        >
                            <span>📤</span>
                            <span>{isExporting ? '导出中...' : '导出全部结果 (.xlsx)'}</span>
                        </button>
                    </div>
                </section>

                {/* 分表结果卡片列表 */}
                <section className="space-y-4">
                    {results.map((res) => {
                        const isCollapsed = !!collapsedSheets[res.sheetId]
                        const sortCfg = sortBySheet[res.sheetId] || { col: null, dir: null }
                        const isBatch = res.mode === 'batch' && !!res.allQueryItems?.length

                        const sortedRows = (() => {
                            if (!sortCfg.col || !sortCfg.dir) return res.rows
                            const key = sortCfg.col
                            return [...res.rows].sort((a, b) => {
                                const av = a[key]
                                const bv = b[key]
                                if (typeof av === 'number' && typeof bv === 'number') {
                                    return sortCfg.dir === 'asc' ? av - bv : bv - av
                                }
                                return sortCfg.dir === 'asc'
                                    ? String(av).localeCompare(String(bv), 'zh-CN', { numeric: true })
                                    : String(bv).localeCompare(String(av), 'zh-CN', { numeric: true })
                            })
                        })()

                        // 构建渲染行（批量模式开启未命中占位行时按原查询顺序交错）
                        const displayEntries: Array<
                            | { type: 'hit'; row: (typeof res.rows)[0] }
                            | { type: 'not_found'; queryId: string; rawValue: string }
                        > = []

                        if (isBatch && showNotFoundRows && res.allQueryItems) {
                            const byId = new Map<string, typeof sortedRows>()
                            for (const r of sortedRows) {
                                const qid = r._BatchQueryID || ''
                                if (!byId.has(qid)) byId.set(qid, [])
                                byId.get(qid)!.push(r)
                            }
                            for (const item of res.allQueryItems) {
                                const hits = byId.get(item.queryId)
                                if (hits && hits.length > 0) {
                                    for (const h of hits) displayEntries.push({ type: 'hit', row: h })
                                } else {
                                    displayEntries.push({
                                        type: 'not_found',
                                        queryId: item.queryId,
                                        rawValue: item.rawValue,
                                    })
                                }
                            }
                        } else {
                            for (const r of sortedRows) {
                                displayEntries.push({ type: 'hit', row: r })
                            }
                        }

                        const notFoundCount = res.notFoundItems?.length ?? 0

                        return (
                            <div key={res.sheetId} className="card overflow-hidden">
                                {/* 卡片头部 */}
                                <div
                                    className="py-2.5 px-4 bg-[rgba(234,179,8,0.1)] border-b border-[var(--border)] cursor-pointer flex flex-wrap justify-between items-center gap-2"
                                    onClick={() =>
                                        setCollapsedSheets((prev) => ({
                                            ...prev,
                                            [res.sheetId]: !prev[res.sheetId],
                                        }))
                                    }
                                >
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span
                                            className={`text-xs transition-transform ${
                                                isCollapsed ? '-rotate-90' : ''
                                            }`}
                                        >
                                            ▼
                                        </span>
                                        <span>{res.platform === 'gsheet' ? '📗' : '📘'}</span>
                                        <span className="font-semibold text-[#eab308]">
                                            [{res.platform === 'gsheet' ? 'Google Sheets' : 'WPS 智能表格'}] {res.sheetName}
                                        </span>
                                        <span className="text-xs text-[var(--text-muted)]">
                                            → {res.criteriaSummary}
                                        </span>
                                    </div>

                                    <div
                                        className="flex items-center gap-2"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <span className="text-xs text-[var(--text-muted)] bg-[var(--card-bg)] border border-[var(--border)] px-2.5 py-1 rounded-full">
                                            命中 {res.rows.length} 条
                                            {isBatch && notFoundCount > 0 ? ` · 未命中 ${notFoundCount}` : ''}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleExportSingle(res)}
                                            disabled={isExporting || displayEntries.length === 0}
                                            className="btn-export text-xs flex items-center gap-1"
                                            style={{ padding: '4px 10px', borderRadius: '6px' }}
                                        >
                                            <span>📤</span>
                                            <span>导出单表</span>
                                        </button>
                                    </div>
                                </div>

                                {/* 卡片表格内容 */}
                                {!isCollapsed && (
                                    <div className="overflow-x-auto max-h-[460px]">
                                        {displayEntries.length === 0 ? (
                                            <div className="py-8 text-center text-sm text-[var(--text-muted)]">
                                                当前工作表中未查找到匹配记录
                                            </div>
                                        ) : (
                                            <table className="w-full border-collapse text-sm">
                                                <thead>
                                                    <tr>
                                                        {isBatch && (
                                                            <>
                                                                <th className="sticky top-0 bg-[var(--table-sticky-bg)] z-20 px-3 py-2 text-left text-xs font-semibold text-[var(--text-muted)] border-b border-[var(--border)] whitespace-nowrap">
                                                                    QueryID
                                                                </th>
                                                                <th className="sticky top-0 bg-[var(--table-sticky-bg)] z-20 px-3 py-2 text-left text-xs font-semibold text-[var(--text-muted)] border-b border-[var(--border)] whitespace-nowrap">
                                                                    查询件号
                                                                </th>
                                                            </>
                                                        )}
                                                        {visibleColumns.map((col) => {
                                                            const isSorted = sortCfg.col === col
                                                            return (
                                                                <th
                                                                    key={col}
                                                                    onClick={() => handleSortColumn(res.sheetId, col)}
                                                                    className="sticky top-0 bg-[var(--table-sticky-bg)] z-20 px-3 py-2 text-left text-xs font-semibold text-[var(--text-muted)] border-b border-[var(--border)] whitespace-nowrap cursor-pointer hover:text-[var(--foreground)] select-none"
                                                                    title="点击切换排序"
                                                                >
                                                                    <span className="inline-flex items-center gap-1">
                                                                        <span>{col}</span>
                                                                        <span className="opacity-70 text-[11px]">
                                                                            {isSorted
                                                                                ? sortCfg.dir === 'asc'
                                                                                    ? '🔼'
                                                                                    : '🔽'
                                                                                : '↕️'}
                                                                        </span>
                                                                    </span>
                                                                </th>
                                                            )
                                                        })}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {displayEntries.map((entry, idx) => {
                                                        if (entry.type === 'not_found') {
                                                            return (
                                                                <tr
                                                                    key={`nf-${entry.queryId}-${idx}`}
                                                                    className="bg-[rgba(245,158,11,0.08)] border-b border-[var(--border)]"
                                                                >
                                                                    <td className="px-3 py-2 font-mono text-xs text-[#eab308] whitespace-nowrap">
                                                                        {entry.queryId}
                                                                    </td>
                                                                    <td className="px-3 py-2 font-mono text-xs font-semibold text-[#eab308] whitespace-nowrap">
                                                                        {entry.rawValue}
                                                                    </td>
                                                                    <td
                                                                        colSpan={visibleColumns.length}
                                                                        className="px-3 py-2 text-xs text-amber-500 italic"
                                                                    >
                                                                        ⚠️ 未在「{res.sheetName}」中查找到匹配记录（占位保留以便核对与导出）
                                                                    </td>
                                                                </tr>
                                                            )
                                                        }

                                                        const row = entry.row
                                                        return (
                                                            <tr
                                                                key={`${row.id}-${idx}`}
                                                                className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors"
                                                            >
                                                                {isBatch && (
                                                                    <>
                                                                        <td className="px-3 py-2 font-mono text-xs text-[#667eea] whitespace-nowrap">
                                                                            {row._BatchQueryID}
                                                                        </td>
                                                                        <td className="px-3 py-2 font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">
                                                                            {row._MatchedQuery}
                                                                        </td>
                                                                    </>
                                                                )}
                                                                {visibleColumns.map((col) => {
                                                                    const rawVal = row[col]
                                                                    const displayVal =
                                                                        col === '单价(USD)'
                                                                            ? `$${Number(rawVal).toFixed(2)}`
                                                                            : String(rawVal)
                                                                    return (
                                                                        <td
                                                                            key={col}
                                                                            onClick={() => handleCopyCell(String(rawVal))}
                                                                            title="点击复制单元格内容"
                                                                            className={`px-3 py-2 whitespace-nowrap cursor-pointer ${
                                                                                col === 'OE号'
                                                                                    ? 'font-mono font-semibold text-[#667eea]'
                                                                                    : col === '单价(USD)'
                                                                                      ? 'font-mono text-emerald-500 font-medium'
                                                                                      : col === '库存数量'
                                                                                        ? Number(rawVal) < 80
                                                                                            ? 'font-mono text-amber-500 font-semibold'
                                                                                            : 'font-mono'
                                                                                        : ''
                                                                            }`}
                                                                        >
                                                                            {displayVal}
                                                                        </td>
                                                                    )
                                                                })}
                                                            </tr>
                                                        )
                                                    })}
                                                </tbody>
                                            </table>
                                        )}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </section>
            </main>

            {/* MCP 配置生成抽屉弹窗（复用生产组件，展示真实的 jim-wps-mcp-server WPS_CONFIG JSON） */}
            {isMcpOpen && (
                <MCPConfigDrawer
                    isOpen={isMcpOpen}
                    onClose={() => setIsMcpOpen(false)}
                    tokens={selectedTokens.length > 0 ? selectedTokens : DEMO_TOKENS}
                />
            )}

            {/* 轻量 Toast 提示 */}
            {toastMessage && (
                <div className="fixed bottom-6 right-6 z-[10001] px-4 py-2.5 rounded-xl bg-[#1a1a3e] text-white border border-[#667eea]/50 shadow-2xl text-sm font-medium animate-in fade-in duration-200">
                    {toastMessage}
                </div>
            )}
        </div>
    )
}
