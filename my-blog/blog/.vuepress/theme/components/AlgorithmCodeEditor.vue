<template>
  <section class="algorithm-code-editor" aria-label="代码练习区">
    <header><h2>Java 代码练习区</h2><span aria-live="polite">{{ notice }}</span></header>
    <p>修改代码时自动保存本机草稿。不同节点和题目分别保存。母题预填参考解答；变式提供练习草稿。</p>
    <label>练习题目<select v-model="problemId"><option v-for="p in problems" :key="p.id" :value="p.id">{{ p.id }}. {{ p.title }}{{ p.star ? ' · 母题' : '' }}</option></select></label>
    <label>代码<textarea v-model="code" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="练习源代码" @keydown.tab.prevent="indent" @input="save" /></label>
    <div class="editor-actions"><button @click="copy">复制代码</button><button @click="download">下载代码</button><button @click="resetPending = true">恢复参考代码</button></div>
    <div v-if="resetPending" role="group" aria-label="确认恢复参考代码"><p>恢复将替换这道题的当前草稿。</p><button @click="reset">确认恢复</button><button @click="resetPending = false">取消</button></div>
    <p class="editor-note">此处支持编辑，不在线执行 Java。请在 LeetCode 提交测试；TreeNode、ListNode 使用题目提供的定义。</p>
  </section>
</template>
<script>
export default {
  props: { node: {type:String,required:true}, problems: {type:Array,required:true}, language: {type:String,required:true}, references: {type:Object,default:()=>({})}, extension: {type:String,default:'txt'} },
  data(){ const id=(this.problems.find(p=>p.star)||this.problems[0]).id; return {problemId:id,code:this.references[id]||'',notice:'',loading:false,resetPending:false} },
  computed:{storageKey(){return `bertking-algorithm-code-v1:${this.node}:${this.problemId}:${this.language}`},reference(){return this.references[this.problemId] || 'import java.util.*;\n\nclass Solution {\n    // 按题目要求补充方法签名和实现。\n}\n'}},
  watch:{storageKey(){this.load()}},
  mounted(){this.load()},
  methods:{save(){try{localStorage.setItem(this.storageKey,this.code);this.notice='草稿已保存在此浏览器'}catch(_){this.notice='无法保存草稿，请复制或下载代码'}},selectProblem(id){if(this.problemId!==id){this.problemId=id}this.$nextTick(()=>{this.$el.scrollIntoView({block:'start'});this.$el.querySelector('textarea').focus()})},load(){this.loading=true;this.resetPending=false;try{const draft=localStorage.getItem(this.storageKey);this.code=draft===null?this.reference:draft;this.notice=draft===null?(this.references[this.problemId]?'Java 参考代码':'变式练习草稿（暂无参考答案）'):'已恢复本机草稿'}catch(_){this.code=this.reference;this.notice='无法读取本机草稿'}this.$nextTick(()=>{this.loading=false})},reset(){this.code=this.reference;this.resetPending=false;this.save()},indent(e){const t=e.target,start=t.selectionStart,end=t.selectionEnd;this.code=this.code.slice(0,start)+'    '+this.code.slice(end);this.save();this.$nextTick(()=>{t.selectionStart=t.selectionEnd=start+4})},async copy(){try{await navigator.clipboard.writeText(this.code);this.notice='代码已复制'}catch(_){this.notice='复制失败，请在编辑区选中代码后复制'}},download(){const url=URL.createObjectURL(new Blob([this.code],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`leetcode-${this.problemId}.${this.extension}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}
}
</script>
<style scoped>
.algorithm-code-editor{margin:32px 0;padding:24px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}header{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}header span,p{font-size:14px;color:var(--muted);line-height:1.8}h2{margin:0;font-size:24px}label{display:grid;gap:10px;margin:20px 0;font-size:16px}select,textarea,button{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:12px}select{max-width:100%;width:100%}textarea{box-sizing:border-box;width:100%;min-height:420px;resize:vertical;tab-size:4;line-height:1.7;font-family:ui-monospace,monospace;font-size:16px;white-space:pre;overflow:auto}button{cursor:pointer}.editor-actions{display:flex;gap:12px;flex-wrap:wrap}:focus-visible{outline:3px solid var(--accent);outline-offset:3px}@media(max-width:600px){.algorithm-code-editor{padding:16px}textarea{min-height:360px}}
</style>
