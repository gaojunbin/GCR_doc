/* GCR Interactive High-DPI Terminal Showcase Engine */
(function () {
    const PROMPT_LOCAL = `<span class="t-p10k-dir"> ~/projects/gcr </span><span class="t-p10k-git"> main ✓ </span> <span class="t-accent">❯</span> `;
    const PROMPT_SSH = `<span class="t-p10k-ssh"> gpu-01 </span><span class="t-p10k-dir"> ~/experiments </span> <span class="t-accent">❯</span> `;
    const PROMPT_LAB = `<span class="t-p10k-dir"> ~/research/ml-lab </span><span class="t-p10k-git"> feat/v2 ● </span> <span class="t-accent">❯</span> `;

    function cursor() {
        return `<span class="t-cursor"></span>`;
    }

    const SCENES = [
        {
            id: "hub",
            cmd: "ohmyshell",
            windowTitle: "zsh — ~/projects/gcr — GCR Interactive Hub",
            tabTitle: { zh: "交互菜单 & 模糊检索", en: "Interactive Hub" },
            caption: {
                zh: "<strong>零记忆负担</strong>：只需记住 <code>ohmyshell</code> 和 <code>ohmytool</code>，方向键选择、按 <code>/</code> 实时模糊过滤，<code>q/Esc</code> 原地返回上一级。",
                en: "<strong>Zero memorization</strong>: Just remember <code>ohmyshell</code> &amp; <code>ohmytool</code>. Navigate with arrows, hit <code>/</code> to live-filter, and <code>q/Esc</code> to step back cleanly."
            },
            duration: 7200,
            frames: [
                { t: 0, html: `${PROMPT_LOCAL}${cursor()}` },
                { t: 350, html: `${PROMPT_LOCAL}<span class="t-bold">ohm</span>${cursor()}` },
                { t: 700, html: `${PROMPT_LOCAL}<span class="t-bold">ohmyshell</span>${cursor()}` },
                {
                    t: 1100,
                    html: `${PROMPT_LOCAL}<span class="t-bold">ohmyshell</span>

  <span class="t-bold t-accent">ohmyshell</span>  <span class="t-muted">GCR interactive command hub</span>

  <span class="t-accent">❯</span> <span class="t-bold t-accent"> 1</span> <span class="t-accent">◉</span> <span class="t-bold">mytool      </span>  Common tools for daily tasks
     <span class="t-muted"> 2 ◯</span> mygit         <span class="t-muted">Git workflow shortcuts</span>
     <span class="t-muted"> 3 ◯</span> myenv         <span class="t-muted">Anaconda environment management</span>
     <span class="t-muted"> 4 ◯</span> mypip         <span class="t-muted">Python pip package management</span>
     <span class="t-muted"> 5 ◯</span> mygpu         <span class="t-muted">GPU and CUDA utilities</span>
     <span class="t-muted"> 6 ◯</span> mypermission  <span class="t-muted">Permission and password management</span>
     <span class="t-muted"> 7 ◯</span> myupdate      <span class="t-muted">Update GCR Toolkit from GitHub</span>

  <span class="t-slate">↑/↓</span> <span class="t-muted">move ·</span> <span class="t-slate">1-7</span> <span class="t-muted">pick ·</span> <span class="t-slate">/</span> <span class="t-muted">filter ·</span> <span class="t-slate">enter</span> <span class="t-muted">confirm ·</span> <span class="t-slate">q</span> <span class="t-muted">quit</span>`
                },
                {
                    t: 2200,
                    html: `${PROMPT_LOCAL}<span class="t-bold">ohmyshell</span>

  <span class="t-bold t-accent">ohmyshell</span>  <span class="t-muted">GCR interactive command hub</span>

  <span class="t-accent">/</span> <span class="t-bold">g</span>${cursor()}  <span class="t-muted">(2/7)</span>
  <span class="t-accent">❯</span> <span class="t-bold t-accent"> 2</span> <span class="t-accent">◉</span> <span class="t-bold">mygit       </span>  Git workflow shortcuts
     <span class="t-muted"> 5 ◯</span> mygpu         <span class="t-muted">GPU and CUDA utilities</span>

  <span class="t-slate">type</span> <span class="t-muted">to filter ·</span> <span class="t-slate">↑/↓</span> <span class="t-muted">move ·</span> <span class="t-slate">enter</span> <span class="t-muted">confirm ·</span> <span class="t-slate">esc</span> <span class="t-muted">clear</span>`
                },
                {
                    t: 2900,
                    html: `${PROMPT_LOCAL}<span class="t-bold">ohmyshell</span>

  <span class="t-bold t-accent">ohmyshell</span>  <span class="t-muted">GCR interactive command hub</span>

  <span class="t-accent">/</span> <span class="t-bold">git</span>${cursor()}  <span class="t-muted">(1/7)</span>
  <span class="t-accent">❯</span> <span class="t-bold t-accent"> 2</span> <span class="t-accent">◉</span> <span class="t-bold">mygit       </span>  Git workflow shortcuts

  <span class="t-slate">type</span> <span class="t-muted">to filter ·</span> <span class="t-slate">↑/↓</span> <span class="t-muted">move ·</span> <span class="t-slate">enter</span> <span class="t-muted">confirm ·</span> <span class="t-slate">esc</span> <span class="t-muted">clear</span>`
                },
                {
                    t: 3800,
                    html: `${PROMPT_LOCAL}<span class="t-bold">ohmyshell</span>

  <span class="t-bold t-accent">ohmyshell</span>  <span class="t-muted">GCR interactive command hub</span>

  <span class="t-ok">✓</span> <span class="t-bold">mygit</span>  <span class="t-muted">→ Git workflow shortcuts</span>

  <span class="t-bold t-accent">gitch</span>  <span class="t-muted">check out a branch</span>

     <span class="t-muted"> 1 ◯</span> main          <span class="t-muted">current</span>
  <span class="t-accent">❯</span> <span class="t-bold t-accent"> 2</span> <span class="t-accent">◉</span> <span class="t-bold">feat/tui-v2 </span>
     <span class="t-muted"> 3 ◯</span> release/2.4

  <span class="t-slate">↑/↓</span> <span class="t-muted">move ·</span> <span class="t-slate">/</span> <span class="t-muted">filter ·</span> <span class="t-slate">enter</span> <span class="t-muted">confirm ·</span> <span class="t-slate">q</span> <span class="t-muted">back</span>`
                },
                {
                    t: 5200,
                    html: `${PROMPT_LOCAL}<span class="t-bold">ohmyshell</span>

  <span class="t-bold t-accent">ohmyshell</span>  <span class="t-muted">GCR interactive command hub</span>

  <span class="t-ok">✓</span> <span class="t-bold">mygit</span>  <span class="t-muted">→ Git workflow shortcuts</span>

  <span class="t-bold t-accent">gitch</span>  <span class="t-muted">check out a branch</span>

  <span class="t-ok">✓</span> <span class="t-bold">feat/tui-v2</span>

Switched to branch '<span class="t-ok">feat/tui-v2</span>'
${PROMPT_LOCAL}${cursor()}`
                }
            ]
        },
        {
            id: "aicoding",
            cmd: "install_aicoding",
            windowTitle: "zsh — AI Coding Agents Manager",
            tabTitle: { zh: "AI 编程助手全家桶", en: "AI Coding Agents" },
            caption: {
                zh: "<strong>一站式 AI 编程工作流</strong>：<code>install_aicoding</code> 批量检测并升级 Claude Code、Codex、Cursor CLI、Grok、Antigravity、Pi；输入 <code>cc</code> / <code>cx</code> 秒启，<code>cx_init</code> 校验并自动配置端点。",
                en: "<strong>Unified AI coding stack</strong>: <code>install_aicoding</code> checks &amp; updates Claude Code, Codex, Cursor CLI, Grok, Antigravity &amp; Pi in one pass. Launch fast with <code>cc</code> / <code>cx</code>."
            },
            duration: 7400,
            frames: [
                { t: 0, html: `${PROMPT_LOCAL}<span class="t-bold">install_aicoding</span>${cursor()}` },
                {
                    t: 650,
                    html: `${PROMPT_LOCAL}<span class="t-bold">install_aicoding</span>

  <span class="t-bold t-accent">install_aicoding</span>  <span class="t-muted">AI coding agents</span>

  <span class="t-muted"> 1</span>  Claude Code        <span class="t-badge-ok">[READY]</span>    <span class="t-muted">2.1.4 (latest)</span>
  <span class="t-muted"> 2</span>  Codex              <span class="t-badge-warn">[UPDATE]</span>   <span class="t-muted">0.152.0 → 0.155.1</span>
  <span class="t-cyan">⠋</span> <span class="t-muted">Checking Cursor CLI...</span>`
                },
                {
                    t: 1500,
                    html: `${PROMPT_LOCAL}<span class="t-bold">install_aicoding</span>

  <span class="t-bold t-accent">install_aicoding</span>  <span class="t-muted">AI coding agents</span>

  <span class="t-muted"> 1</span>  Claude Code        <span class="t-badge-ok">[READY]</span>    <span class="t-muted">2.1.4 (latest)</span>
  <span class="t-muted"> 2</span>  Codex              <span class="t-badge-warn">[UPDATE]</span>   <span class="t-muted">0.152.0 → 0.155.1</span>
  <span class="t-muted"> 3</span>  Cursor CLI         <span class="t-badge-ok">[READY]</span>    <span class="t-muted">2026.12.10 (latest)</span>
  <span class="t-muted"> 4</span>  Grok Build         <span class="t-badge-ok">[READY]</span>    <span class="t-muted">1.0.18 (latest)</span>
  <span class="t-muted"> 5</span>  Antigravity CLI    <span class="t-badge-ok">[READY]</span>    <span class="t-muted">1.4.2 (latest)</span>
  <span class="t-muted"> 6</span>  Pi agent           <span class="t-badge-err">[MISSING]</span>  <span class="t-muted">not installed</span>

  <span class="t-bold t-accent">Install / update</span>  <span class="t-muted">pick what to run</span>

  <span class="t-accent">❯</span> <span class="t-bold t-accent"> 1</span> <span class="t-accent">◼</span> <span class="t-bold">Codex     </span>  update 0.152.0 → 0.155.1
     <span class="t-muted"> 2 ◻</span> Pi agent    <span class="t-muted">install</span>

  <span class="t-slate">↑/↓</span> <span class="t-muted">move ·</span> <span class="t-slate">space</span> <span class="t-muted">toggle ·</span> <span class="t-slate">a</span> <span class="t-muted">all ·</span> <span class="t-slate">enter</span> <span class="t-muted">confirm</span>  <span class="t-bold t-accent">1 selected</span>`
                },
                {
                    t: 3100,
                    html: `${PROMPT_LOCAL}<span class="t-bold">install_aicoding</span>

  <span class="t-bold t-accent">Install / update</span>  <span class="t-muted">pick what to run</span>

  <span class="t-ok">✓</span> <span class="t-bold">Codex, Pi agent</span>  <span class="t-muted">2 selected</span>

  <span class="t-ok">✓</span> Codex updated: 0.152.0 → 0.155.1
  <span class="t-ok">✓</span> Pi agent installed at ~/.pi/agent/bin/pi
  <span class="t-muted">run cc, cx, cursor, google, grok or pi to start an agent</span>`
                },
                {
                    t: 4700,
                    html: `${PROMPT_LOCAL}<span class="t-bold">cx_init</span>

  <span class="t-bold t-accent">cx_init</span>  <span class="t-muted">Codex endpoint and API key</span>

  <span class="t-accent">❯</span> <span class="t-bold">API endpoint</span> <span class="t-muted">(https://ai.junbingao.com/v1)</span> <span class="t-accent">›</span> 
  <span class="t-accent">❯</span> <span class="t-bold">API key</span> <span class="t-muted">(hidden)</span> <span class="t-accent">›</span> 
  <span class="t-ok">✓</span> found 6 gpt models
  <span class="t-ok">✓</span> wrote ~/.codex/config.toml
  <span class="t-ok">✓</span> wrote ~/.codex/auth.json
  <span class="t-muted">Default model</span> gpt-5.4

${PROMPT_LOCAL}<span class="t-bold">cx</span>${cursor()}`
                }
            ]
        },
        {
            id: "transfer",
            cmd: "tssh / download",
            windowTitle: "tssh — Multi-Server Login & Drag-Drop Transfer",
            tabTitle: { zh: "集群登录 & 文件传输", en: "SSH & File Transfer" },
            caption: {
                zh: "<strong>告别第三方传输软件</strong>：<code>tssh</code> 分组检索秒连服务器，本地文件直接拖拽进终端即可高速上传，<code>download</code> 菜单点选即可回传本地。",
                en: "<strong>No more SFTP clients</strong>: Search grouped servers with <code>tssh</code>, drag &amp; drop files directly onto the terminal to upload, or run <code>download</code> to pick files back."
            },
            duration: 7200,
            frames: [
                { t: 0, html: `${PROMPT_LOCAL}<span class="t-bold">tssh</span>${cursor()}` },
                {
                    t: 650,
                    html: `${PROMPT_LOCAL}<span class="t-bold">tssh</span>

<span class="t-accent">?</span> <span class="t-bold">Select a server:</span> <span class="t-cyan">nscc</span>${cursor()}
  <span class="t-accent">❯</span> <span class="t-bold t-bg-sel">nscc-nus01</span>    <span class="t-muted">asp2a-login-nus01</span>   <span class="t-purple">[NUS, NSCC]</span>
    nscc-nus02    <span class="t-muted">asp2a-login-nus02</span>   <span class="t-purple">[NUS, NSCC]</span>
    gpu-cluster   <span class="t-muted">10.24.18.92</span>         <span class="t-ok">[GPU, Lab]</span>`
                },
                {
                    t: 2000,
                    html: `<span class="t-ok">✓</span> Connected to <span class="t-bold">nscc-nus01</span> (trzsz drag-and-drop enabled)

${PROMPT_SSH}<span class="t-muted"># Dragging local folder → terminal...</span>
  <span class="t-cyan">▲</span> <span class="t-bold">dataset_v3.tar.gz</span>
  <span class="t-muted">[</span><span class="t-accent">████████████████</span><span class="t-muted">░░░░░░░░]</span> <span class="t-bold"> 67%</span>  <span class="t-slate">1.42 GB / 2.10 GB · 52.4 MB/s</span>`
                },
                {
                    t: 3300,
                    html: `<span class="t-ok">✓</span> Connected to <span class="t-bold">nscc-nus01</span> (trzsz drag-and-drop enabled)

${PROMPT_SSH}<span class="t-ok">✓</span> Received <span class="t-bold">dataset_v3.tar.gz</span> (2.10 GB in 40.1s)

${PROMPT_SSH}<span class="t-bold">download</span>

  <span class="t-bold t-accent">download</span>  <span class="t-muted">send something from ~/experiments</span>

     <span class="t-muted"> 1 ◯</span> dataset_v3.tar.gz  <span class="t-muted">file</span>
  <span class="t-accent">❯</span> <span class="t-bold t-accent"> 2</span> <span class="t-accent">◉</span> <span class="t-bold">eval_report.pdf  </span>  file
     <span class="t-muted"> 3 ◯</span> checkpoints        <span class="t-muted">folder</span>

  <span class="t-slate">↑/↓</span> <span class="t-muted">move ·</span> <span class="t-slate">/</span> <span class="t-muted">filter ·</span> <span class="t-slate">enter</span> <span class="t-muted">confirm ·</span> <span class="t-slate">q</span> <span class="t-muted">quit</span>`
                },
                {
                    t: 5200,
                    html: `${PROMPT_SSH}<span class="t-bold">download</span>

  <span class="t-ok">✓</span> <span class="t-bold">eval_report.pdf</span>  <span class="t-muted">→ file</span>

  <span class="t-ok">✓</span> Saved <span class="t-bold">eval_report.pdf</span> to local <span class="t-accent">~/Downloads/</span> (4.8 MB · 0.2s)
${PROMPT_SSH}${cursor()}`
                }
            ]
        },
        {
            id: "autocomplete",
            cmd: "zsh-myincr & j",
            windowTitle: "zsh — Smart Fuzzy Autocomplete & Autojump",
            tabTitle: { zh: "智能补全 & 目录秒跳", en: "Fuzzy & Autojump" },
            caption: {
                zh: "<strong>丝滑键入体验</strong>：内置 <code>zsh-myincr</code> 大小写不敏感补全 + 历史命令联想，配合 <code>j</code> 智能目录学习，几下按键直达目标路径。",
                en: "<strong>Effortless typing</strong>: Case-insensitive incremental completion with history autosuggestions, paired with <code>j</code> smart frequency-based directory jumping."
            },
            duration: 6400,
            frames: [
                { t: 0, html: `${PROMPT_LOCAL}${cursor()}` },
                { t: 450, html: `${PROMPT_LOCAL}<span class="t-ok">j</span> <span class="t-bold">ml</span><span class="t-ghost">lab</span>${cursor()}` },
                {
                    t: 1200,
                    html: `${PROMPT_LOCAL}<span class="t-ok">j</span> <span class="t-bold">ml</span>
<span class="t-muted">/Users/alex/research/ml-lab</span>

${PROMPT_LAB}${cursor()}`
                },
                {
                    t: 2100,
                    html: `${PROMPT_LOCAL}<span class="t-ok">j</span> <span class="t-bold">ml</span>
<span class="t-muted">/Users/alex/research/ml-lab</span>

${PROMPT_LAB}<span class="t-ok">docker</span> <span class="t-bold">com</span><span class="t-ghost">pose logs -f --tail=100 trainer</span>${cursor()}

  <span class="t-accent">❯</span> <span class="t-bold t-bg-sel">compose</span>   <span class="t-muted">Define and run multi-container applications</span>
    commit    <span class="t-muted">Create a new image from a container's changes</span>`
                },
                {
                    t: 3600,
                    html: `${PROMPT_LOCAL}<span class="t-ok">j</span> <span class="t-bold">ml</span>
<span class="t-muted">/Users/alex/research/ml-lab</span>

${PROMPT_LAB}<span class="t-ok">docker</span> compose logs -f --tail=100 trainer${cursor()}
  <span class="t-muted">↑ press → to accept autosuggestion · Tab to cycle fuzzy matches</span>`
                },
                {
                    t: 4900,
                    html: `${PROMPT_LAB}<span class="t-ok">sz</span> ./checkpoints 1

    <span class="t-muted">$</span> <span class="t-accent">du -h -d 1 ./checkpoints</span>

  1.2G    ./checkpoints/epoch_05
  2.4G    ./checkpoints/epoch_10
  3.6G    ./checkpoints
${PROMPT_LAB}${cursor()}`
                }
            ]
        },
        {
            id: "saferm",
            cmd: "del / empty_trash",
            windowTitle: "zsh — safe-rm Trash Protection",
            tabTitle: { zh: "安全删除 & 回收站", en: "Safe Delete & Trash" },
            caption: {
                zh: "<strong>再也不怕手滑 rm -rf</strong>：文件和目录统一 <code>del</code> 移入回收站，同名自动加时间戳防覆盖，<code>empty_trash</code> 可视化清理空间。",
                en: "<strong>Fearless file cleanup</strong>: <code>del</code> moves both files and folders safely into Trash with automatic timestamps, and <code>empty_trash</code> shows size before cleaning."
            },
            duration: 6600,
            frames: [
                { t: 0, html: `${PROMPT_LAB}<span class="t-bold">del</span> old_weights/ debug.log${cursor()}` },
                {
                    t: 1100,
                    html: `${PROMPT_LAB}<span class="t-bold">del</span> old_weights/ debug.log
  <span class="t-ok">✓</span> Moved <span class="t-bold">old_weights/</span> → <span class="t-muted">~/.Trash/old_weights_2026-12-15_15-20-11</span>
  <span class="t-ok">✓</span> Moved <span class="t-bold">debug.log</span>    → <span class="t-muted">~/.Trash/debug.log</span>

${PROMPT_LAB}<span class="t-bold">empty_trash</span>${cursor()}`
                },
                {
                    t: 2500,
                    html: `${PROMPT_LAB}<span class="t-bold">empty_trash</span>

  <span class="t-bold t-accent">empty_trash</span>  <span class="t-muted">~/.Trash (14 items, 2.4G)</span>

  <span class="t-accent">❯</span> <span class="t-bold t-accent"> 1</span> <span class="t-accent">◉</span> <span class="t-bold">everything    </span>  Permanently remove all 14 item(s) in trash
     <span class="t-muted"> 2 ◯</span> older than 30d  <span class="t-muted">Remove files untouched for 30 days</span>

  <span class="t-slate">↑/↓</span> <span class="t-muted">move ·</span> <span class="t-slate">1-2</span> <span class="t-muted">pick ·</span> <span class="t-slate">enter</span> <span class="t-muted">confirm ·</span> <span class="t-slate">q</span> <span class="t-muted">quit</span>`
                },
                {
                    t: 4100,
                    html: `${PROMPT_LAB}<span class="t-bold">empty_trash</span>

  <span class="t-bold t-accent">empty_trash</span>  <span class="t-muted">~/.Trash (14 items, 2.4G)</span>

  <span class="t-ok">✓</span> <span class="t-bold">older than 30d</span>  <span class="t-muted">→ Remove files untouched for 30 days</span>

  <span class="t-ok">✓</span> files older than 30 days cleared

${PROMPT_LAB}${cursor()}`
                }
            ]
        },
        {
            id: "code",
            cmd: "code <remote_file>",
            windowTitle: "ssh gpu-01 — Remote Editing via Local VS Code",
            tabTitle: { zh: "远程文件无缝编辑", en: "Remote VS Code" },
            caption: {
                zh: "<strong>用本地 IDE 编辑远程文件</strong>：在服务器上直接输入 <code>code config.yaml</code>，自动通过 rmate 隧道唤起本地 VS Code / Sublime，保存即实时回传。",
                en: "<strong>Edit remote files in local IDE</strong>: Type <code>code config.yaml</code> on any SSH server to open it in local VS Code / Sublime with instant save-back sync."
            },
            duration: 6400,
            frames: [
                { t: 0, html: `${PROMPT_SSH}<span class="t-bold">code</span> train_config.yaml${cursor()}` },
                {
                    t: 1100,
                    html: `${PROMPT_SSH}<span class="t-bold">code</span> train_config.yaml

  <span class="t-cyan">⠋</span> <span class="t-muted">Tunneling train_config.yaml via RmatePort 52698 → local VS Code...</span>`
                },
                {
                    t: 2200,
                    html: `${PROMPT_SSH}<span class="t-bold">code</span> train_config.yaml

  <span class="t-muted">╭─</span> <span class="t-bold t-accent">Local VS Code · Remote Sync</span> <span class="t-muted">─────────────────────────────╮</span>
  <span class="t-muted">│</span>  <span class="t-purple">model</span>:       <span class="t-ok">"qwen3-coder-32b"</span>
  <span class="t-muted">│</span>  <span class="t-purple">batch_size</span>:  <span class="t-amber">64</span>  <span class="t-muted"># edited in local VS Code (⌘S)</span>
  <span class="t-muted">│</span>  <span class="t-purple">lr</span>:          <span class="t-amber">2e-5</span>
  <span class="t-muted">│</span>  <span class="t-purple">precision</span>:   <span class="t-ok">"bf16"</span>
  <span class="t-muted">╰─────────────────────────────────────────────────────────────╯</span>
  <span class="t-ok">✓</span> Saved &amp; synced back to <span class="t-bold">gpu-01:~/experiments/train_config.yaml</span>`
                },
                {
                    t: 4500,
                    html: `${PROMPT_SSH}<span class="t-bold">code</span> train_config.yaml
  <span class="t-ok">✓</span> Saved &amp; synced back to <span class="t-bold">gpu-01:~/experiments/train_config.yaml</span>

${PROMPT_SSH}<span class="t-bold">listen</span>
  <span class="t-bold t-accent">listen</span>  <span class="t-muted">from ~/.ssh/config</span>
  <span class="t-ok">✓</span> <span class="t-bold">gpu-01</span>  <span class="t-muted">→ http://localhost:8888</span>
${PROMPT_SSH}${cursor()}`
                }
            ]
        }
    ];

    let activeIndex = 0;
    let isPlaying = true;
    let elapsed = 0;
    let lastTick = 0;
    let rafId = null;
    let currentLang = "zh";
    let lastFrameIdx = -1;

    const screenEl = document.getElementById("terminal-screen");
    const titleEl = document.getElementById("terminal-title");
    const captionEl = document.getElementById("terminal-caption");
    const tabsContainer = document.getElementById("demo-tabs");
    const playPauseBtn = document.getElementById("demo-play-btn");
    const replayBtn = document.getElementById("demo-replay-btn");
    const prevBtn = document.getElementById("demo-prev-btn");
    const nextBtn = document.getElementById("demo-next-btn");

    if (!screenEl || !tabsContainer) return;

    function renderTabs() {
        tabsContainer.innerHTML = SCENES.map((s, idx) => `
            <button class="demo-tab ${idx === activeIndex ? "active" : ""}" data-scene="${idx}" type="button">
                <span class="demo-tab-cmd">${s.cmd}</span>
                <span class="demo-tab-title">${s.tabTitle[currentLang]}</span>
                <span class="demo-tab-progress" id="demo-prog-${idx}"></span>
            </button>
        `).join("");

        tabsContainer.querySelectorAll(".demo-tab").forEach(btn => {
            btn.addEventListener("click", () => {
                selectScene(Number(btn.dataset.scene));
            });
        });
    }

    function updateCaptionAndTitle() {
        const scene = SCENES[activeIndex];
        titleEl.textContent = scene.windowTitle;
        captionEl.innerHTML = scene.caption[currentLang];
        playPauseBtn.textContent = isPlaying
            ? (currentLang === "zh" ? "暂停" : "Pause")
            : (currentLang === "zh" ? "播放" : "Play");
        replayBtn.textContent = currentLang === "zh" ? "重播" : "Replay";
    }

    function selectScene(index) {
        activeIndex = (index + SCENES.length) % SCENES.length;
        elapsed = 0;
        lastFrameIdx = -1;
        tabsContainer.querySelectorAll(".demo-tab").forEach((el, i) => {
            el.classList.toggle("active", i === activeIndex);
            const prog = document.getElementById(`demo-prog-${i}`);
            if (prog) prog.style.width = "0%";
        });
        updateCaptionAndTitle();
        renderFrameAt(0);
    }

    function renderFrameAt(ms) {
        const scene = SCENES[activeIndex];
        let frameIdx = 0;
        for (let i = 0; i < scene.frames.length; i++) {
            if (ms >= scene.frames[i].t) frameIdx = i;
        }
        if (frameIdx !== lastFrameIdx) {
            lastFrameIdx = frameIdx;
            screenEl.innerHTML = scene.frames[frameIdx].html;
        }
        const pct = Math.min(100, (ms / scene.duration) * 100);
        const prog = document.getElementById(`demo-prog-${activeIndex}`);
        if (prog) prog.style.width = `${pct.toFixed(1)}%`;
    }

    function tick(now) {
        if (!lastTick) lastTick = now;
        const dt = Math.min(120, now - lastTick);
        lastTick = now;

        if (isPlaying) {
            elapsed += dt;
            const scene = SCENES[activeIndex];
            if (elapsed >= scene.duration) {
                selectScene(activeIndex + 1);
            } else {
                renderFrameAt(elapsed);
            }
        }
        rafId = requestAnimationFrame(tick);
    }

    playPauseBtn.addEventListener("click", () => {
        isPlaying = !isPlaying;
        updateCaptionAndTitle();
    });

    replayBtn.addEventListener("click", () => {
        isPlaying = true;
        elapsed = 0;
        lastFrameIdx = -1;
        updateCaptionAndTitle();
        renderFrameAt(0);
    });

    prevBtn.addEventListener("click", () => selectScene(activeIndex - 1));
    nextBtn.addEventListener("click", () => selectScene(activeIndex + 1));

    // Pause animation when user hovers over terminal screen to read comfortably
    screenEl.addEventListener("mouseenter", () => { screenEl.dataset.wasPlaying = isPlaying ? "1" : "0"; isPlaying = false; updateCaptionAndTitle(); });
    screenEl.addEventListener("mouseleave", () => { if (screenEl.dataset.wasPlaying === "1") { isPlaying = true; updateCaptionAndTitle(); } });

    window.GCRTerminalDemo = {
        setLang(lang) {
            currentLang = lang;
            renderTabs();
            updateCaptionAndTitle();
            renderFrameAt(elapsed);
        }
    };

    renderTabs();
    updateCaptionAndTitle();
    renderFrameAt(0);
    rafId = requestAnimationFrame(tick);
})();
