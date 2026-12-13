<template>
  <section class="rust-runner" :aria-label="t('Rust 在线编辑器', 'Rust editor')">
    <header class="runner-header">
      <strong>Rust <span>↗</span></strong
      ><span>{{ t('可编辑 · 可运行', 'EDIT · RUN · EXPLORE') }}</span
      ><span v-if="saved" class="runner-saved">{{ t('草稿已保存', 'Draft saved') }}</span>
    </header>
    <div class="runner-options">
      <label
        >{{ t('工具链', 'Channel')
        }}<select v-model="channel">
          <option>stable</option>
          <option>beta</option>
          <option>nightly</option>
        </select></label
      >
      <label
        >Edition<select v-model="edition">
          <option>2021</option>
          <option>2024</option>
          <option>2018</option>
          <option>2015</option>
        </select></label
      >
      <label
        >{{ t('构建', 'Build')
        }}<select v-model="mode">
          <option value="debug">Debug</option>
          <option value="release">Release</option>
        </select></label
      >
      <label
        >{{ t('操作', 'Action')
        }}<select v-model="action" :aria-label="t('操作', 'Action')">
          <option value="run">{{ t('运行', 'Run') }}</option>
          <option value="test">{{ t('测试', 'Test') }}</option>
          <option value="check">{{ t('编译库', 'Build library') }}</option>
        </select></label
      >
      <label class="runner-wrap"
        ><input type="checkbox" v-model="wrap" />{{
          t('补充 fn main()', 'Wrap in fn main()')
        }}</label
      >
    </div>
    <div class="runner-display-options">
      <label
        >{{ t('字号', 'Font size') }}
        <input
          type="range"
          min="12"
          max="26"
          step="1"
          v-model.number="fontSize"
          :aria-label="t('编辑字体大小', 'Editor font size')"
        />
        <output>{{ fontSize }}px</output></label
      >
      <label
        >{{ t('高度', 'Height') }}
        <input
          type="range"
          min="280"
          max="1000"
          step="20"
          v-model.number="editorHeight"
          :aria-label="t('编辑区高度', 'Editor height')"
        />
        <output>{{ editorHeight }}px</output></label
      >
      <button
        @click="
          fontSize = 16
          editorHeight = 480
        "
      >
        {{ t('重置视图', 'Reset view') }}
      </button>
      <span>{{ t('拖动编辑区右下角可调整大小', 'Drag the bottom-right corner to resize') }}</span>
    </div>
    <div
      v-if="!editorFailed"
      ref="editor"
      class="rust-source rust-editor-host"
      :style="{ '--runner-font-size': fontSize + 'px', height: editorHeight + 'px' }"
    >
      <div v-if="!editor" class="runner-loading">
        {{ t('正在加载编辑器…', 'Loading editor…') }}
      </div>
    </div>
    <textarea
      v-else
      ref="editor"
      class="rust-source"
      v-model="code"
      :aria-label="t('Rust 源代码', 'Rust source code')"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      autocorrect="off"
      :style="{ fontSize: fontSize + 'px', height: editorHeight + 'px' }"
      @keydown="onKeydown"
    ></textarea>
    <div class="runner-actions">
      <button v-if="!running" class="runner-run" @click="run">
        ▶
        {{
          action === 'test'
            ? t('运行测试', 'Run tests')
            : action === 'check'
            ? t('编译', 'Build')
            : t('运行', 'Run')
        }}</button
      ><button v-else class="runner-run" @click="cancel">
        ■ {{ t('停止等待', 'Stop waiting') }}</button
      ><button @click="copy">{{ copied ? t('已复制', 'Copied') : t('复制', 'Copy') }}</button
      ><button @click="reset">{{ t('恢复原始代码', 'Reset code') }}</button
      ><a :href="playgroundURL" target="_blank" rel="noopener noreferrer"
        >{{ t('在官方 Playground 打开', 'Open in Playground') }} ↗</a
      >
    </div>
    <p class="runner-hint">
      {{
        t(
          'Ctrl / ⌘ + Enter 运行 · Tab 缩进。运行时，代码会发送至 Rust Playground；仅支持其可用依赖，无网络访问。',
          'Ctrl / ⌘ + Enter to run · Tab to indent. Running sends code to Rust Playground. Available crates only; no network access.'
        )
      }}
    </p>
    <div v-if="status" class="runner-result" :aria-busy="running.toString()">
      <div class="runner-status" role="status">{{ statusText }}</div>
      <p v-if="error" class="runner-error" role="alert">{{ error }}</p>
      <template v-if="stdout"
        ><h4>{{ t('标准输出', 'Standard output') }}</h4>
        <pre tabindex="0">{{ stdout }}</pre></template
      ><template v-if="stderr"
        ><h4>{{ t('编译与诊断', 'Compiler & diagnostics') }}</h4>
        <pre tabindex="0">{{ stderr }}</pre>
      </template>
    </div>
  </section>
</template>
<script>
const SAMPLE = 'fn main() {\n    let name = "Rust";\n    println!("Hello, {name}! 🦀");\n}\n'
export default {
  inject: { blogPreferences: { default: null } },
  props: {
    initialCode: { type: String, default: SAMPLE },
    storageKey: { type: String, required: true },
  },
  data() {
    return {
      code: this.initialCode,
      editor: null,
      editorFailed: false,
      fontSize: 16,
      editorHeight: 480,
      channel: 'stable',
      edition: '2021',
      mode: 'debug',
      action: 'run',
      wrap: false,
      saved: false,
      copied: false,
      running: false,
      status: '',
      stdout: '',
      stderr: '',
      error: '',
    }
  },
  computed: {
    lang() {
      return this.blogPreferences ? this.blogPreferences.lang : 'zh'
    },
    effectiveCode() {
      return this.wrap ? 'fn main() {\n' + this.code + '\n}\n' : this.code
    },
    playgroundURL() {
      return (
        'https://play.rust-lang.org/?' +
        new URLSearchParams({
          version: this.channel,
          mode: this.mode,
          edition: this.edition,
          code: this.effectiveCode,
        }).toString()
      )
    },
    statusText() {
      const labels = {
        running: ['正在编译和运行…', 'Compiling and running…'],
        success: ['执行成功', 'Execution succeeded'],
        failed: ['编译或运行失败', 'Compilation or execution failed'],
        error: ['无法完成请求', 'Request failed'],
        cancelled: [
          '已停止等待（远程任务可能仍在执行）',
          'Stopped waiting (the remote task may still be running)',
        ],
      }
      const label = labels[this.status]
      return label ? this.t(...label) : ''
    },
  },
  watch: {
    lang() {
      if (this.editor) this.editor.setAriaLabel(this.t('Rust 源代码', 'Rust source code'))
    },
    fontSize() {
      this.save()
    },
    editorHeight() {
      this.save()
    },
    code() {
      this.save()
    },
    channel() {
      this.save()
    },
    edition() {
      this.save()
    },
    mode() {
      this.save()
    },
    action() {
      this.save()
    },
    wrap() {
      this.save()
    },
    storageKey() {
      this.cancel()
      this.load()
    },
  },
  mounted() {
    this.load()
    if (window.ResizeObserver) {
      this.resizeObserver = new ResizeObserver(() => {
        const height = Math.round(this.$refs.editor.getBoundingClientRect().height)
        if (height >= 280 && Math.abs(height - this.editorHeight) > 1)
          this.editorHeight = Math.min(2000, height)
      })
      this.resizeObserver.observe(this.$refs.editor)
    }
    this.initEditor()
  },
  beforeDestroy() {
    this._destroyed = true
    if (this.editor) this.editor.destroy()
    if (this.resizeObserver) this.resizeObserver.disconnect()
    if (this.controller) this.controller.abort()
    clearTimeout(this.copyTimer)
  },
  methods: {
    t(zh, en) {
      return this.lang === 'en' ? en : zh
    },
    load() {
      this.code = this.initialCode
      this.fontSize = 16
      this.editorHeight = 480
      this.channel = 'stable'
      this.edition = '2021'
      this.mode = 'debug'
      this.action = 'run'
      this.wrap = false
      this.status = ''
      this.stdout = ''
      this.stderr = ''
      this.error = ''
      this.saved = false
      try {
        const p = JSON.parse(localStorage.getItem('bertking-rust:' + this.storageKey) || 'null')
        if (!p || typeof p.code !== 'string') return
        this.code = p.code
        if (Number.isFinite(p.fontSize)) this.fontSize = Math.min(26, Math.max(12, p.fontSize))
        if (Number.isFinite(p.editorHeight))
          this.editorHeight = Math.min(2000, Math.max(280, p.editorHeight))
        for (const [key, values] of Object.entries({
          channel: ['stable', 'beta', 'nightly'],
          edition: ['2015', '2018', '2021', '2024'],
          mode: ['debug', 'release'],
          action: ['run', 'test', 'check'],
        }))
          if (values.includes(p[key])) this[key] = p[key]
        this.wrap = p.wrap === true
        this.saved = true
      } catch (_) {}
      if (this.editor) this.editor.setCode(this.code)
    },
    save() {
      if (typeof localStorage === 'undefined') return
      try {
        localStorage.setItem(
          'bertking-rust:' + this.storageKey,
          JSON.stringify({
            code: this.code,
            fontSize: this.fontSize,
            editorHeight: this.editorHeight,
            channel: this.channel,
            edition: this.edition,
            mode: this.mode,
            action: this.action,
            wrap: this.wrap,
          })
        )
        this.saved = true
      } catch (_) {
        this.saved = false
      }
    },
    reset() {
      this.cancel()
      this.code = this.initialCode
      if (this.editor) this.editor.setCode(this.code)
      this.status = ''
      this.stdout = ''
      this.stderr = ''
      this.error = ''
      this.save()
    },
    async copy() {
      try {
        await navigator.clipboard.writeText(this.code)
        this.copied = true
        clearTimeout(this.copyTimer)
        this.copyTimer = setTimeout(() => {
          this.copied = false
        }, 1600)
      } catch (_) {
        if (this.editor) this.editor.focus()
        else {
          this.$refs.editor.focus()
          this.$refs.editor.select()
        }
      }
    },
    async initEditor() {
      try {
        const mod = await import(/* webpackChunkName: 'rust-editor' */ './rust-editor.js')
        if (this._destroyed || this.editorFailed) return
        this.$refs.editor.innerHTML = ''
        this.editor = await mod.createRustEditor({
          container: this.$refs.editor,
          initialCode: this.code,
          ariaLabel: this.t('Rust 源代码', 'Rust source code'),
          onDocChange: (code) => {
            this.code = code
          },
          onRun: () => this.run(),
        })
      } catch (err) {
        console.warn('Rust editor failed to load, falling back to plain textarea.', err)
        this.editorFailed = true
        if (this.resizeObserver) {
          this.resizeObserver.disconnect()
          this.resizeObserver.observe(this.$refs.editor)
        }
      }
    },
    onKeydown(e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        this.run()
      } else if (e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault()
        const el = e.target
        const start = el.selectionStart
        const end = el.selectionEnd
        el.setRangeText('    ', start, end, 'end')
        this.code = el.value
      }
    },
    cancel() {
      if (this.controller) {
        this.controller.abort()
        this.controller = null
        this.running = false
        this.status = 'cancelled'
      }
    },
    async run() {
      if (this.running) return
      this.running = true
      this.status = 'running'
      this.error = ''
      this.stdout = ''
      this.stderr = ''
      const controller = new AbortController()
      this.controller = controller
      let timedOut = false
      const timer = setTimeout(() => {
        timedOut = true
        controller.abort()
      }, 45000)
      try {
        const response = await fetch('https://play.rust-lang.org/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channel: this.channel,
            mode: this.mode,
            edition: this.edition,
            crateType: this.action === 'check' ? 'lib' : 'bin',
            tests: this.action === 'test',
            backtrace: false,
            code: this.effectiveCode,
          }),
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('HTTP ' + response.status)
        const result = await response.json()
        if (typeof result.success !== 'boolean') throw new Error('Invalid response')
        if (this.controller !== controller) return
        this.stdout = typeof result.stdout === 'string' ? result.stdout : ''
        this.stderr = typeof result.stderr === 'string' ? result.stderr : ''
        this.status = result.success ? 'success' : 'failed'
      } catch (err) {
        if (this.controller !== controller) return
        if (err.name === 'AbortError' && !timedOut) this.status = 'cancelled'
        else {
          this.status = 'error'
          this.error = timedOut
            ? this.t(
                '等待超过 45 秒，请重试或在官方 Playground 中运行。',
                'Timed out after 45 seconds. Retry or open in Playground.'
              )
            : this.t(
                '执行服务暂时无法连接，请重试或在官方 Playground 中运行。',
                'The execution service is unavailable. Retry or open in Playground.'
              )
        }
      } finally {
        clearTimeout(timer)
        if (this.controller === controller) {
          this.controller = null
          this.running = false
        }
      }
    },
  },
}
</script>
