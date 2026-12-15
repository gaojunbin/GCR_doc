/* GCR Documentation App */
(function () {
    const INSTALL_TARGETS = {
        auto: {
            cmd: "curl -fsSL https://gcr.junbingao.com/install.sh | sh",
            note: {
                zh: "自动识别当前系统；若 Linux 本机已有 Zsh，可直接复用并跳过编译与 sudo。",
                en: "Detects your system automatically and reuses an existing Zsh on Linux when available."
            }
        },
        macos: {
            cmd: "GCR_TARGET=macos curl -fsSL https://gcr.junbingao.com/install.sh | sh",
            note: {
                zh: "使用系统自带 Zsh，原有 ~/.zshrc 自动备份至 ~/.zshrc.gcr-backup。",
                en: "Uses macOS system Zsh and backs up any existing ~/.zshrc to ~/.zshrc.gcr-backup."
            }
        },
        ubuntu: {
            cmd: "GCR_TARGET=ubuntu curl -fsSL https://gcr.junbingao.com/install.sh | sh",
            note: {
                zh: "Ubuntu / Debian（有 sudo）；加 GCR_SKIP_ZSH=1 可直接复用现有 Zsh。",
                en: "Ubuntu / Debian with sudo. Set GCR_SKIP_ZSH=1 to reuse an existing Zsh without prompting."
            }
        },
        nosudo: {
            cmd: "GCR_TARGET=ubuntu-nosudo curl -fsSL https://gcr.junbingao.com/install.sh | sh",
            note: {
                zh: "无 root 权限服务器 / NUS HPC：优先复用现有 Zsh，否则自动编译 Zsh 5.9 到 ~/zsh。",
                en: "No-sudo Linux / NUS HPC: reuses existing Zsh or compiles Zsh 5.9 into ~/zsh."
            }
        },
        nscc: {
            cmd: "GCR_TARGET=nscc curl -fsSL https://gcr.junbingao.com/install.sh | sh",
            note: {
                zh: "NSCC Singapore 环境，保留 Cray module 命令支持。",
                en: "NSCC Singapore target with Cray module support preserved."
            }
        },
        github: {
            cmd: "curl -fsSL https://raw.githubusercontent.com/gaojunbin/GCR/master/install_gcr.sh | sh",
            note: {
                zh: "当官网镜像不可达时，直接从 GitHub 安装。",
                en: "Install straight from GitHub if the primary site mirror is unreachable."
            }
        }
    };

    const CONFIG_SNIPPETS = {
        ssh: {
            title: { zh: "~/.ssh/config 参考模板", en: "~/.ssh/config Template" },
            desc: {
                zh: "兼容原生 ssh、tssh 分组检索与拖拽传输，以及 listen 主机选择与 code 远程编辑。",
                en: "Compatible with native ssh, tssh grouped login & drag-drop transfer, listen, and remote code editing."
            },
            code: `Host *
    RemoteForward 52698 127.0.0.1:52698
    #!! EnableDragFile Yes

Host nscc*
    #!! GroupLabels NUS
    #!! GroupLabels NSCC

Host nscc
    HostName aspire2a.nus.edu.sg
    User your_username
    ServerAliveInterval 60
    PreferredAuthentications publickey
    IdentityFile ~/.ssh/nus/nscc
    #!! HideHost yes

Host nscc-nus01
    HostName asp2a-login-nus01
    User your_username
    IdentityFile ~/.ssh/nus/nscc
    ProxyJump nscc`
        },
        rmate: {
            title: { zh: "远程 code 本地编辑器配置", en: "Local Editor Setup for Remote `code`" },
            desc: {
                zh: "服务器端运行 install_discard_vim 后，在本地 VS Code 安装 Remote VSCode（或 Sublime 安装 rsub）：",
                en: "After running install_discard_vim on the server, install Remote VSCode (or rsub in Sublime) locally:"
            },
            code: `// 1. 本地 ~/.ssh/config
Host *
    RemoteForward 52698 127.0.0.1:52698

// 2. 本地 VS Code settings.json (插件: Remote VSCode)
{
    "remote.port": 52698,
    "remote.onstartup": true,
    "remote.host": "127.0.0.1",
    "remote.dontShowPortAlreadyInUseError": false
}`
        }
    };

    const CATEGORIES = [
        { id: "all", zh: "全部", en: "All" },
        { id: "ai", zh: "AI 编程", en: "AI Agents" },
        { id: "core", zh: "日常工具", en: "Utilities" },
        { id: "git", zh: "Git", en: "Git" },
        { id: "py", zh: "Conda & Pip", en: "Conda & Pip" },
        { id: "gpu", zh: "GPU & 权限", en: "GPU & Perms" },
        { id: "files", zh: "文件与 SSH", en: "Files & SSH" },
        { id: "tool", zh: "软件安装", en: "Installers" },
        { id: "env", zh: "环境变量", en: "Config Vars" }
    ];

    const COMMANDS = [
        { cmd: "ohmyshell", args: "", cat: "core", group: "Hub", zh: "打开日常命令交互菜单（支持 / 实时搜索、q 返回上一级）", en: "Open the interactive shell command hub (/ to search, q to go back)" },
        { cmd: "ohmytool", args: "[-l]", cat: "tool", group: "Hub", zh: "打开分类软件安装目录（支持全局 / 搜索）", en: "Open the categorized tool installer catalog (/ to search)" },
        { cmd: "myupdate", args: "[--no-restart]", cat: "core", group: "Update", zh: "拉取、语法校验并原子更新 GCR（失败自动回滚）", en: "Fetch, verify, and atomically update GCR with rollback safety" },
        { cmd: "gcr_repair_prompt", args: "", cat: "core", group: "Update", zh: "联网修复或补装 Powerlevel10k gitstatusd 提示符依赖", en: "Install or repair Powerlevel10k gitstatusd helper" },
        { cmd: "show_GCR_info", args: "", cat: "core", group: "Hub", zh: "显示 GCR 信息与核心命令概览", en: "Display GCR banner and command overview" },
        { cmd: "sc", args: "", cat: "core", group: "Shell", zh: "重新加载 Shell 配置（source ~/.zshrc）", en: "Reload shell profile (source ~/.zshrc)" },
        { cmd: "cl", args: "", cat: "core", group: "Shell", zh: "清屏（clear）", en: "Clear terminal screen" },

        { cmd: "install_aicoding", args: "", cat: "ai", group: "ohmytool", zh: "检测、安装与更新 Claude Code、Codex、Cursor、Grok、Antigravity、Pi", en: "Check, install, and update Claude Code, Codex, Cursor, Grok, Antigravity & Pi" },
        { cmd: "install_herdr", args: "", cat: "ai", group: "ohmytool", zh: "安装 Herdr 编码 Agent 终端运行环境", en: "Install Herdr terminal runtime for coding agents" },
        { cmd: "cc", args: "[args...]", cat: "ai", group: "AI", zh: "启动 Claude Code（跳过权限确认，未安装时询问安装）", en: "Launch Claude Code without permission prompts" },
        { cmd: "cx", args: "[args...]", cat: "ai", group: "AI", zh: "启动 Codex（跳过审批与沙箱）", en: "Launch Codex bypassing approvals and sandbox" },
        { cmd: "cx_init", args: "", cat: "ai", group: "AI", zh: "配置 Codex 自定义端点与 API Key，先校验 /models 并自动选可用模型", en: "Configure Codex endpoint & key with /models validation" },
        { cmd: "pi_init", args: "", cat: "ai", group: "AI", zh: "配置 Pi 的 OpenAI 兼容端点，自动发现可用模型并保留原有软链", en: "Configure Pi endpoint, auto-discover models, preserve symlinks" },
        { cmd: "cursor", args: "[args...]", cat: "ai", group: "AI", zh: "以 YOLO 模式启动 Cursor CLI", en: "Launch Cursor CLI in YOLO mode" },
        { cmd: "google", args: "[args...]", cat: "ai", group: "AI", zh: "以无确认模式启动 Antigravity CLI", en: "Launch Antigravity CLI without permission prompts" },
        { cmd: "grok", args: "[args...]", cat: "ai", group: "AI", zh: "以 YOLO 模式启动 Grok Build CLI", en: "Launch Grok Build CLI in YOLO mode" },

        { cmd: "jp", args: "[port]", cat: "core", group: "mytool", zh: "无浏览器启动 Jupyter Lab，自动检查端口占用", en: "Start Jupyter Lab (--no-browser) with port conflict check" },
        { cmd: "listen", args: "", cat: "core", group: "mytool", zh: "SSH 端口转发（-L / -R / -D），自动读取 ~/.ssh/config 供菜单选择", en: "SSH port forwarding (-L / -R / -D) with ~/.ssh/config host picker" },
        { cmd: "listen_vpn", args: "[host] [port]", cat: "core", group: "mytool", zh: "转发远程 Clash 控制台到本地", en: "Forward remote Clash dashboard locally" },
        { cmd: "pathadd", args: "[dir]", cat: "core", group: "mytool", zh: "将目录加入 PATH（默认当前目录，立即生效并去重持久化）", en: "Add directory to PATH (defaults to $PWD, immediate + deduplicated)" },
        { cmd: "condainit", args: "[path]", cat: "core", group: "mytool", zh: "自动探测本机 Conda 路径并写入配置，立即生效", en: "Auto-detect local Conda paths, configure RC, and load immediately" },
        { cmd: "sz", args: "[path] [depth]", cat: "core", group: "mytool", zh: "查看磁盘占用、按大小排序目录体积、精准统计文件与目录数量", en: "Disk usage, sorted directory sizes, and accurate entry counts" },
        { cmd: "download_googledrive", args: "[url|id]", cat: "core", group: "mytool", zh: "通过 gdown 下载 Google Drive 文件或文件夹（自动识别链接）", en: "Download Google Drive files or folders via gdown" },
        { cmd: "vpstest", args: "", cat: "core", group: "mytool", zh: "使用 NodeBench 测试服务器性能与网络", en: "Benchmark server performance with NodeBench" },
        { cmd: "startvpn / stopvpn", args: "[socks] [http]", cat: "core", group: "Proxy", zh: "开启或关闭当前终端的代理环境变量", en: "Enable or disable terminal proxy environment variables" },
        { cmd: "tb", args: "[logdir] [port]", cat: "core", group: "ML", zh: "启动 TensorBoard", en: "Launch TensorBoard" },
        { cmd: "pcat", args: "<file>", cat: "core", group: "Shell", zh: "语法高亮查看文件内容（pygmentize）", en: "Syntax-highlighted cat using pygmentize" },
        { cmd: "dockeradd", args: "[user]", cat: "core", group: "Docker", zh: "将用户加入 docker 用户组实现免 sudo 操作", en: "Add user to docker group" },
        { cmd: "uview", args: "[file.bam]", cat: "core", group: "Bio", zh: "通过 samtools 查看 .bam 文件", en: "Inspect .bam files via samtools" },
        { cmd: "icloudfix", args: "", cat: "core", group: "macOS", zh: "macOS 专用：重启 bird 与 cloudd 恢复 iCloud 同步", en: "macOS only: restart bird & cloudd for stalled iCloud sync" },

        { cmd: "tssh", args: "", cat: "files", group: "SSH", zh: "交互式分组搜索登录服务器，默认开启拖拽上传", en: "Grouped interactive SSH login with drag-and-drop upload" },
        { cmd: "upload", args: "", cat: "files", group: "Transfer", zh: "通过 trz 上传本地文件或文件夹", en: "Upload files or folders via trz" },
        { cmd: "download", args: "[files...]", cat: "files", group: "Transfer", zh: "无参数弹出交互式列表，通过 tsz 下载文件或文件夹", en: "Interactive picker to download files or folders via tsz" },
        { cmd: "del", args: "<paths...>", cat: "files", group: "safe-rm", zh: "将文件或目录安全移入回收站（自动加时间戳，>10GB 提醒）", en: "Move files or folders safely to Trash with timestamps" },
        { cmd: "delf", args: "<paths...>", cat: "files", group: "safe-rm", zh: "永久删除文件或目录（/bin/rm -rf）", en: "Permanently delete files or folders (/bin/rm -rf)" },
        { cmd: "empty_trash", args: "", cat: "files", group: "safe-rm", zh: "查看回收站占用，清空全部或清理 30 天前的文件", en: "Show trash size and clear everything or items older than 30 days" },
        { cmd: "code", args: "<file>", cat: "files", group: "Editor", zh: "远程走 rmate 同步本地编辑；本地 macOS 优先 code CLI → Devin → VS Code", en: "Remote rmate sync; local macOS prefers code CLI → Devin → VS Code" },
        { cmd: "j", args: "<keyword>", cat: "files", group: "Nav", zh: "Autojump 按访问频率模糊跳转常用目录", en: "Autojump fuzzy directory jump by frequency" },
        { cmd: "l", args: "", cat: "files", group: "Browser", zh: "启动 joshuto 终端文件管理器（如已安装）", en: "Launch joshuto terminal file browser (when installed)" },

        { cmd: "gita", args: "[files...]", cat: "git", group: "mygit", zh: "无参数打开多选列表暂存文件；带参数等同 git add", en: "Interactive multi-select staging without args; git add otherwise" },
        { cmd: "gitaa", args: "", cat: "git", group: "mygit", zh: "git add .", en: "git add ." },
        { cmd: "gitc", args: "[msg]", cat: "git", group: "mygit", zh: "交互提交（暂存区为空时主动询问是否先 git add .）", en: "Interactive commit (offers git add . if nothing is staged)" },
        { cmd: "gitch", args: "[branch]", cat: "git", group: "mygit", zh: "交互式模糊搜索并切换分支", en: "Interactive searchable branch checkout" },
        { cmd: "gitps", args: "[args...]", cat: "git", group: "mygit", zh: "自动推送当前所在分支至 origin（兼容 main / master / 特性分支）", en: "Push current branch to origin automatically" },
        { cmd: "gitpl / gitst / gitb", args: "", cat: "git", group: "mygit", zh: "git pull / git status / git branch", en: "git pull / git status / git branch" },
        { cmd: "gc", args: "[url]", cat: "git", group: "mygit", zh: "git clone（无参数时交互提示输入地址）", en: "git clone (prompts for URL if omitted)" },

        { cmd: "env", args: "[name]", cat: "py", group: "myenv", zh: "交互选择并激活或退出 Conda 环境", en: "Interactively activate or deactivate a Conda environment" },
        { cmd: "lenv", args: "", cat: "py", group: "myenv", zh: "列出全部 Conda 环境", en: "List Conda environments" },
        { cmd: "cenv", args: "[name]", cat: "py", group: "myenv", zh: "创建全新环境（默认 Python 3.11 + Jupyter Kernel）或克隆现有环境", en: "Create fresh env (Python 3.11 + ipykernel) or clone existing" },
        { cmd: "denv", args: "", cat: "py", group: "myenv", zh: "交互选择并二次确认删除 Conda 环境（保护 base）", en: "Interactively delete a Conda environment (protects base)" },
        { cmd: "pipset", args: "", cat: "py", group: "mypip", zh: "切换 Pip 镜像源（清华 / 阿里 / 腾讯 / 中科大 / 官方 PyPI）", en: "Switch pip mirror (Tsinghua / Aliyun / Tencent / USTC / PyPI)" },
        { cmd: "pipbase", args: "", cat: "py", group: "mypip", zh: "多选安装 pygments、gpustat、jupyterlab、tensorboard、gdown 等基础包", en: "Multi-select install of GCR helper Python packages" },
        { cmd: "pipl / pipi / pipu", args: "[pkgs...]", cat: "py", group: "mypip", zh: "查看包；自动检测 requirements*.txt 安装；多选模糊搜索批量卸载", en: "List/show; auto-detect requirements*.txt; searchable multi-select uninstall" },

        { cmd: "gpu", args: "", cat: "gpu", group: "mygpu", zh: "gpustat -i 0.2 -p 实时查看 GPU 占用", en: "Real-time GPU usage via gpustat" },
        { cmd: "nvidia", args: "", cat: "gpu", group: "mygpu", zh: "watch -n 0.2 nvidia-smi 实时刷新显卡信息", en: "Real-time nvidia-smi watcher" },
        { cmd: "pid", args: "", cat: "gpu", group: "mygpu", zh: "查看占用 GPU 的进程 PID（可选 sudo）", en: "List processes holding GPUs via fuser" },
        { cmd: "gpus", args: "", cat: "gpu", group: "mygpu", zh: "输出 CUDA_VISIBLE_DEVICES 便于快速复制", en: "Print CUDA_VISIBLE_DEVICES" },
        { cmd: "mychmod / mychown", args: "[path] [val]", cat: "gpu", group: "mypermission", zh: "交互修改文件或目录权限与所有者（自动区分目录 -R）", en: "Interactive chmod / chown for files or directories" },

        { cmd: "install_base", args: "", cat: "tool", group: "ohmytool", zh: "多选安装 autojump、fzf、trzsz、safe-rm", en: "Multi-select install autojump, fzf, trzsz, safe-rm" },
        { cmd: "new_vps_help", args: "", cat: "tool", group: "ohmytool", zh: "新服务器初始化推荐安装顺序", en: "Recommended setup sequence for new servers" },
        { cmd: "install_tssh / install_trzsz", args: "", cat: "tool", group: "ohmytool", zh: "分平台安装 tssh 客户端与 trzsz 文件传输工具", en: "Install tssh client and trzsz file transfer" },
        { cmd: "install_safe_rm / install_discard_vim", args: "", cat: "tool", group: "ohmytool", zh: "安装 safe-rm 回收站或 rmate 远程编辑", en: "Install safe-rm trash or rmate remote editing" },
        { cmd: "install_joshuto / install_spacevim", args: "", cat: "tool", group: "ohmytool", zh: "安装 joshuto 终端文件浏览器或 SpaceVim", en: "Install joshuto file browser or SpaceVim" },
        { cmd: "install_docker", args: "", cat: "tool", group: "ohmytool", zh: "Ubuntu 安装 Docker Engine、Compose 插件及可选 NVIDIA GPU 工具包", en: "Install Docker Engine, Compose plugin & optional NVIDIA toolkit" },
        { cmd: "install_nginxproxy / install_frp", args: "", cat: "tool", group: "ohmytool", zh: "部署 Nginx Proxy Manager 或交互式配置 FRP 服务端/客户端", en: "Deploy Nginx Proxy Manager or configure FRP server/client" },
        { cmd: "install_vpn / install_xui / install_xrayr", args: "", cat: "tool", group: "ohmytool", zh: "部署 Clash Docker 代理、X-UI 面板或 XrayR", en: "Deploy Clash proxy, X-UI panel, or XrayR" },
        { cmd: "install_overleaf / install_cloudreve", args: "", cat: "tool", group: "ohmytool", zh: "部署开源 Overleaf 协作平台或 Cloudreve 私有云盘", en: "Deploy self-hosted Overleaf or Cloudreve" },
        { cmd: "install_jellyfin / install_qbittorrent / install_image", args: "", cat: "tool", group: "ohmytool", zh: "部署 Jellyfin 影视库、qBittorrent 或 Lsky-Pro 图床", en: "Deploy Jellyfin, qBittorrent, or Lsky-Pro" },
        { cmd: "install_serverstatus / install_copypaste / install_deepl", args: "", cat: "tool", group: "ohmytool", zh: "部署 Ward 状态监控、MicroBin 剪贴板或 DeepL 翻译", en: "Deploy Ward monitor, MicroBin pastebin, or DeepL" },
        { cmd: "install_PBShelper / install_htop_wo_sudo / install_samtools", args: "", cat: "tool", group: "ohmytool", zh: "HPC/NSCC 工具：PBShelper、无 root htop 与 samtools", en: "HPC/research helpers: PBShelper, rootless htop, and samtools" },

        { cmd: "SHOW_GCR_INFO=true", args: "", cat: "env", group: "~/.zshrc", zh: "启动终端时显示 GCR 欢迎信息与命令速查", en: "Display GCR banner and quick reference on startup" },
        { cmd: "CHECK_GCR_UPDATE=true", args: "", cat: "env", group: "~/.zshrc", zh: "后台静默检查更新（配 AUTO_GCR_UPDATE=true 自动升级）", en: "Background update check (pair with AUTO_GCR_UPDATE=true)" },
        { cmd: "SAFE_RM_TRASH", args: "=$HOME/.Trash", cat: "env", group: "~/.zshrc", zh: "自定义 safe-rm 回收站目录", en: "Custom trash directory path for safe-rm" },
        { cmd: "RmatePort / JupyterPort / TensorboardPort", args: "", cat: "env", group: "~/.zshrc", zh: "设置 code、jp、tb 的默认端口", en: "Default ports for code, jp, and tb" },
        { cmd: "GCR_NO_ANIM=1 / NO_COLOR=1", args: "", cat: "env", group: "~/.zshrc", zh: "关闭终端动画或彩色输出", en: "Disable terminal animations or ANSI colors" }
    ];

    let lang = localStorage.getItem("gcr_lang") || "zh";
    let activeInstall = "auto";
    let activeCat = "all";
    let searchQuery = "";

    const toastEl = document.getElementById("toast");
    let toastTimer = null;

    function showToast(msg) {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
    }

    async function copyText(text, btn) {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
            } else {
                const ta = document.createElement("textarea");
                ta.value = text;
                ta.style.position = "fixed";
                ta.style.opacity = "0";
                document.body.appendChild(ta);
                ta.select();
                document.execCommand("copy");
                document.body.removeChild(ta);
            }
            showToast(lang === "zh" ? `已复制 ${text.slice(0, 44)}${text.length > 44 ? "…" : ""}` : `Copied ${text.slice(0, 44)}${text.length > 44 ? "…" : ""}`);
            if (btn) {
                const orig = btn.textContent;
                btn.classList.add("copied");
                btn.textContent = lang === "zh" ? "已复制" : "Copied";
                setTimeout(() => {
                    btn.classList.remove("copied");
                    btn.textContent = orig;
                }, 1500);
            }
        } catch {
            showToast(lang === "zh" ? "请手动选中复制" : "Please copy manually");
        }
    }

    function applyLang(l) {
        lang = l;
        document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
        localStorage.setItem("gcr_lang", lang);

        document.querySelectorAll("[data-zh][data-en]").forEach(el => {
            const val = el.getAttribute(`data-${lang}`);
            if (val === null) return;
            if (el.tagName === "INPUT") {
                el.placeholder = val;
            } else if (el.hasAttribute("data-html")) {
                el.innerHTML = val;
            } else {
                el.textContent = val;
            }
        });

        document.querySelectorAll(".lang-btn").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.langBtn === lang);
        });

        const pdfLink = document.getElementById("manual-pdf-link");
        const mdLink = document.getElementById("manual-md-link");
        if (pdfLink) pdfLink.href = lang === "zh" ? "data/manual.pdf" : "data/manual-en.pdf";
        if (mdLink) mdLink.href = lang === "zh"
            ? "https://github.com/gaojunbin/GCR/blob/master/doc/manual.md"
            : "https://github.com/gaojunbin/GCR/blob/master/doc/manual-en.md";

        renderInstallTarget();
        renderCatPills();
        renderCommands();

        if (window.GCRTerminalDemo) {
            window.GCRTerminalDemo.setLang(lang);
        }
    }

    function renderInstallTarget() {
        const t = INSTALL_TARGETS[activeInstall];
        const cmdEl = document.getElementById("install-cmd-text");
        const noteEl = document.getElementById("install-env-note");
        if (cmdEl) cmdEl.textContent = t.cmd;
        if (noteEl) noteEl.textContent = t.note[lang];
        document.querySelectorAll(".env-pill").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.target === activeInstall);
        });
    }

    function renderCatPills() {
        const box = document.getElementById("cat-pills");
        if (!box) return;
        box.innerHTML = CATEGORIES.map(c => `
            <button type="button" class="cat-pill ${c.id === activeCat ? "active" : ""}" data-cat="${c.id}">
                ${c[lang]}
            </button>
        `).join("");
        box.querySelectorAll(".cat-pill").forEach(btn => {
            btn.addEventListener("click", () => {
                activeCat = btn.dataset.cat;
                renderCatPills();
                renderCommands();
            });
        });
    }

    function renderCommands() {
        const grid = document.getElementById("cmd-grid");
        const countEl = document.getElementById("cmd-count");
        if (!grid) return;

        const q = searchQuery.trim().toLowerCase();
        const terms = q ? q.split(/\s+/) : [];

        const filtered = COMMANDS.filter(item => {
            if (activeCat !== "all" && item.cat !== activeCat) return false;
            if (!terms.length) return true;
            const hay = `${item.cmd} ${item.args} ${item.group} ${item.zh} ${item.en}`.toLowerCase();
            return terms.every(w => hay.includes(w));
        });

        if (countEl) {
            countEl.textContent = lang === "zh"
                ? `${filtered.length} / ${COMMANDS.length} 条命令，点击即可复制`
                : `${filtered.length} / ${COMMANDS.length} commands — click to copy`;
        }

        if (!filtered.length) {
            grid.innerHTML = `<div class="empty-state">${lang === "zh" ? "未找到匹配的命令。" : "No matching commands."}</div>`;
            return;
        }

        grid.innerHTML = filtered.map(item => `
            <button type="button" class="cmd-item" data-copy="${item.cmd.split(" / ")[0]}">
                <div class="cmd-item-main">
                    <div class="cmd-item-head">
                        <span class="cmd-name">${item.cmd}</span>
                        ${item.args ? `<span class="cmd-args">${item.args}</span>` : ""}
                        <span class="cmd-group-tag">${item.group}</span>
                    </div>
                    <p class="cmd-desc">${item[lang]}</p>
                </div>
            </button>
        `).join("");

        grid.querySelectorAll(".cmd-item").forEach(btn => {
            btn.addEventListener("click", () => copyText(btn.dataset.copy));
        });
    }

    const modal = document.getElementById("config-modal");
    const modalTitle = document.getElementById("modal-title");
    const modalDesc = document.getElementById("modal-desc");
    const modalCode = document.getElementById("modal-code");
    const modalCopyBtn = document.getElementById("modal-copy-btn");

    function openConfigModal(key) {
        const snippet = CONFIG_SNIPPETS[key];
        if (!snippet || !modal) return;
        modalTitle.textContent = snippet.title[lang];
        modalDesc.textContent = snippet.desc[lang];
        modalCode.textContent = snippet.code;
        modalCopyBtn.onclick = () => copyText(snippet.code, modalCopyBtn);
        modal.classList.add("open");
    }

    function closeConfigModal() {
        if (modal) modal.classList.remove("open");
    }

    document.querySelectorAll(".lang-btn").forEach(btn => {
        btn.addEventListener("click", () => applyLang(btn.dataset.langBtn));
    });

    const heroCopyBtn = document.getElementById("hero-copy-btn");
    if (heroCopyBtn) {
        heroCopyBtn.addEventListener("click", () => {
            copyText("curl -fsSL https://gcr.junbingao.com/install.sh | sh", heroCopyBtn);
        });
    }

    const installCopyBtn = document.getElementById("install-copy-btn");
    if (installCopyBtn) {
        installCopyBtn.addEventListener("click", () => {
            copyText(INSTALL_TARGETS[activeInstall].cmd, installCopyBtn);
        });
    }

    document.querySelectorAll(".env-pill").forEach(btn => {
        btn.addEventListener("click", () => {
            activeInstall = btn.dataset.target;
            renderInstallTarget();
        });
    });

    document.querySelectorAll("[data-copy-inline]").forEach(el => {
        el.addEventListener("click", () => copyText(el.getAttribute("data-copy-inline")));
    });

    document.querySelectorAll("[data-modal]").forEach(btn => {
        btn.addEventListener("click", () => openConfigModal(btn.getAttribute("data-modal")));
    });

    const modalCloseBtn = document.getElementById("modal-close-btn");
    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeConfigModal);
    if (modal) {
        modal.addEventListener("click", e => {
            if (e.target === modal) closeConfigModal();
        });
    }

    const searchInput = document.getElementById("cmd-search");
    if (searchInput) {
        searchInput.addEventListener("input", e => {
            searchQuery = e.target.value;
            renderCommands();
        });
    }

    document.addEventListener("keydown", e => {
        if (e.key === "Escape") {
            closeConfigModal();
            if (document.activeElement === searchInput) searchInput.blur();
        } else if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
            if (searchInput) {
                e.preventDefault();
                searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
                setTimeout(() => searchInput.focus(), 180);
            }
        }
    });

    const sections = ["overview", "install", "guide", "commands", "faq"];
    const navLinks = document.querySelectorAll(".nav-links a");
    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;
                    navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === `#${id}`));
                }
            });
        },
        { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
    });

    applyLang(lang);
})();
