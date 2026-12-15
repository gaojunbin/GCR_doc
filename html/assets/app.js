/* GCR Homepage & Interactive Documentation App */
(function () {
    const INSTALL_TARGETS = {
        auto: {
            cmd: "curl -fsSL https://gcr.junbingao.com/install.sh | sh",
            note: {
                zh: "自动识别当前系统并高亮推荐选项；若本机已有 Zsh，可直接一键复用，跳过编译与 sudo。",
                en: "Auto-detects your OS and highlights the recommended target. Reuses existing Zsh on Linux when available."
            }
        },
        macos: {
            cmd: "GCR_TARGET=macos curl -fsSL https://gcr.junbingao.com/install.sh | sh",
            note: {
                zh: "直接使用 macOS 系统自带 Zsh，数秒完成配置，原有 ~/.zshrc 自动备份到 ~/.zshrc.gcr-backup。",
                en: "Uses macOS system Zsh directly. Finishes in seconds and backs up any existing ~/.zshrc to ~/.zshrc.gcr-backup."
            }
        },
        ubuntu: {
            cmd: "GCR_TARGET=ubuntu curl -fsSL https://gcr.junbingao.com/install.sh | sh",
            note: {
                zh: "Ubuntu / Debian（有 sudo）：支持复用已有 Zsh（加 GCR_SKIP_ZSH=1 可跳过询问）或通过 apt 自动安装。",
                en: "Ubuntu / Debian with sudo: reuses existing Zsh (pass GCR_SKIP_ZSH=1 to skip prompt) or installs via apt."
            }
        },
        nosudo: {
            cmd: "GCR_TARGET=ubuntu-nosudo curl -fsSL https://gcr.junbingao.com/install.sh | sh",
            note: {
                zh: "无 root 权限服务器 / NUS HPC：若已有 Zsh 直接复用，否则自动将 Zsh 5.9 编译到 ~/zsh 并写入 ~/.bash_profile。",
                en: "No-sudo Linux / NUS HPC: reuses existing Zsh or compiles Zsh 5.9 into ~/zsh and hooks ~/.bash_profile."
            }
        },
        nscc: {
            cmd: "GCR_TARGET=nscc curl -fsSL https://gcr.junbingao.com/install.sh | sh",
            note: {
                zh: "NSCC Singapore 专用：自动保留 Cray module 环境支持与完整补全路径。",
                en: "NSCC Singapore target: builds/configures Zsh while preserving Cray module environment support."
            }
        },
        github: {
            cmd: "curl -fsSL https://raw.githubusercontent.com/gaojunbin/GCR/master/install_gcr.sh | sh",
            note: {
                zh: "直连 GitHub 源安装（当官网镜像不可达时使用）。",
                en: "Install straight from GitHub raw content if the primary site mirror is unreachable."
            }
        }
    };

    const CONFIG_SNIPPETS = {
        ssh: {
            title: { zh: "推荐 ~/.ssh/config 配置模板（Tssh + Code 通用）", en: "Recommended ~/.ssh/config Template (Tssh + Remote Code)" },
            desc: {
                zh: "完全兼容原生 ssh、tssh 分组检索、文件拖拽上传，以及 GCR 的 listen / listen_vpn 主机菜单与 code 远程编辑端口转发。",
                en: "Fully compatible with native ssh, tssh group search & drag-drop transfer, GCR listen host menus, and remote code editing."
            },
            code: `# 全局配置：开启 rmate 端口转发（供 code 命令使用）与拖拽上传
Host *
    RemoteForward 52698 127.0.0.1:52698
    #!! EnableDragFile Yes

# 按前缀将多台服务器归类到不同标签
Host nscc*
    #!! GroupLabels NUS
    #!! GroupLabels NSCC

# 跳板节点（HideHost yes 在 tssh 与 listen 菜单中隐藏）
Host nscc
    HostName aspire2a.nus.edu.sg
    User your_username
    ServerAliveInterval 60
    PreferredAuthentications publickey
    IdentityFile ~/.ssh/nus/nscc
    #!! HideHost yes

# 实际登录节点
Host nscc-nus01
    HostName asp2a-login-nus01
    User your_username
    IdentityFile ~/.ssh/nus/nscc
    ProxyJump nscc`
        },
        rmate: {
            title: { zh: "远程 code 编辑本地编辑器配置", en: "Local Editor Setup for Remote `code`" },
            desc: {
                zh: "在远程服务器执行 install_discard_vim 后，在本地 VS Code 安装 Remote VSCode 插件（或在 Sublime 安装 rsub），并添加如下配置：",
                en: "After running install_discard_vim on the server, install Remote VSCode (or rsub in Sublime) locally and add:"
            },
            code: `// 1. 本地 ~/.ssh/config
Host *
    RemoteForward 52698 127.0.0.1:52698

// 2. 本地 VS Code settings.json (安装插件: Remote VSCode)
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
        { id: "ai", zh: "AI Coding", en: "AI Coding" },
        { id: "core", zh: "核心与日常", en: "Core & Daily" },
        { id: "git", zh: "Git", en: "Git" },
        { id: "py", zh: "Conda & Pip", en: "Conda & Pip" },
        { id: "gpu", zh: "GPU & 权限", en: "GPU & Perms" },
        { id: "files", zh: "文件与传输", en: "Files & SSH" },
        { id: "tool", zh: "安装目录 (ohmytool)", en: "Installers (ohmytool)" },
        { id: "env", zh: "环境变量", en: "Config Vars" }
    ];

    const COMMANDS = [
        // Core Hubs
        { cmd: "ohmyshell", args: "", cat: "core", group: "Hub", zh: "打开 GCR 日常命令交互主菜单（方向键选择、/ 模糊搜索、q 返回）", en: "Open GCR interactive shell command hub (arrows, / search, q back)" },
        { cmd: "ohmytool", args: "[-l]", cat: "tool", group: "Hub", zh: "打开 10 大分类、35+ 一键软件安装器目录（支持全局 / 检索）", en: "Open categorized & searchable catalog of 35+ one-click tool installers" },
        { cmd: "myupdate", args: "[--no-restart]", cat: "core", group: "Update", zh: "从 GitHub 拉取、语法校验并原子更新 GCR（失败自动回滚）", en: "Fetch, syntax-verify, and atomically update GCR from GitHub with rollback" },
        { cmd: "gcr_repair_prompt", args: "", cat: "core", group: "Update", zh: "联网修复或安装 Powerlevel10k gitstatusd 提示符依赖", en: "Manually install or repair Powerlevel10k gitstatusd prompt helper" },
        { cmd: "show_GCR_info", args: "", cat: "core", group: "Hub", zh: "显示 GCR 动态 Logo 与核心命令速查表", en: "Display GCR animated banner and quick command reference" },
        { cmd: "sc", args: "", cat: "core", group: "Shell", zh: "重新加载当前 Shell 配置文件（source ~/.zshrc）", en: "Reload shell profile (source ~/.zshrc)" },
        { cmd: "cl", args: "", cat: "core", group: "Shell", zh: "快速清屏（clear）", en: "Clear terminal screen" },

        // AI Coding
        { cmd: "install_aicoding", args: "", cat: "ai", group: "ohmytool", zh: "批量检测版本、安装与更新 Claude Code、Codex、Cursor CLI、Grok、Antigravity、Pi", en: "Check, install, and update Claude Code, Codex, Cursor CLI, Grok, Antigravity & Pi" },
        { cmd: "install_herdr", args: "", cat: "ai", group: "ohmytool", zh: "安装 Herdr 编码 Agent 终端运行环境", en: "Install Herdr terminal runtime for coding agents" },
        { cmd: "cc", args: "[args...]", cat: "ai", group: "Launcher", zh: "极速启动 Claude Code（跳过权限确认，未安装自动询问安装）", en: "Launch Claude Code without permission prompts (offers install if missing)" },
        { cmd: "cx", args: "[args...]", cat: "ai", group: "Launcher", zh: "极速启动 Codex（跳过审批与沙箱，兼容终端按键增强）", en: "Launch Codex bypassing approvals and sandbox" },
        { cmd: "cx_init", args: "", cat: "ai", group: "Setup", zh: "交互配置 Codex 自定义端点与 Key：先校验 /models，自动选可用 gpt 模型并可重启 daemon", en: "Configure Codex endpoint & key: validates /models, picks gpt model, restarts daemon" },
        { cmd: "pi_init", args: "", cat: "ai", group: "Setup", zh: "交互配置 Pi 的 OpenAI 兼容端点，自动发现可用模型并保留原有配置与软链", en: "Configure Pi OpenAI-compatible endpoint, discover models, preserve symlinks" },
        { cmd: "cursor", args: "[args...]", cat: "ai", group: "Launcher", zh: "以 YOLO 模式启动 Cursor CLI Agent", en: "Launch Cursor CLI agent in YOLO mode" },
        { cmd: "google", args: "[args...]", cat: "ai", group: "Launcher", zh: "以无确认模式启动 Antigravity CLI", en: "Launch Antigravity CLI without permission prompts" },
        { cmd: "grok", args: "[args...]", cat: "ai", group: "Launcher", zh: "以 YOLO 模式启动 Grok Build CLI", en: "Launch Grok Build CLI in YOLO mode" },

        // mytool
        { cmd: "jp", args: "[port]", cat: "core", group: "mytool", zh: "无浏览器模式启动 Jupyter Lab，自动检测端口是否被占用", en: "Start Jupyter Lab (--no-browser) with port conflict check" },
        { cmd: "listen", args: "", cat: "core", group: "mytool", zh: "SSH 端口转发（-L/-R/-D），自动解析 ~/.ssh/config 提供可搜索主机菜单", en: "SSH port forwarding (-L/-R/-D) with searchable ~/.ssh/config host picker" },
        { cmd: "listen_vpn", args: "[host] [port]", cat: "core", group: "mytool", zh: "转发远程服务器 Clash 控制台到本地，支持主机菜单选择", en: "Forward remote Clash dashboard locally with SSH host picker" },
        { cmd: "pathadd", args: "[dir]", cat: "core", group: "mytool", zh: "添加目录到 PATH（默认当前目录，立即生效，自动去重持久化）", en: "Add directory to PATH (defaults to $PWD, immediate + deduplicated persistence)" },
        { cmd: "condainit", args: "[path]", cat: "core", group: "mytool", zh: "自动探测本机 Conda 安装路径，写入配置并立即加载到当前终端", en: "Auto-detect local Conda paths, update shell RC, and load immediately" },
        { cmd: "sz", args: "[path] [depth]", cat: "core", group: "mytool", zh: "查看磁盘占用、按大小排序目录体积、精准统计文件/目录/软链数量", en: "Inspect disk usage, sorted directory sizes, and accurate entry counts" },
        { cmd: "download_googledrive", args: "[url|id]", cat: "core", group: "mytool", zh: "通过 gdown 下载 Google Drive 文件或文件夹（自动识别完整 URL 与文件夹）", en: "Download Google Drive files/folders via gdown (auto-detects URLs & folders)" },
        { cmd: "vpstest", args: "", cat: "core", group: "mytool", zh: "一键运行 NodeBench 测试服务器性能与网络线路", en: "Benchmark VPS CPU, disk, and network with NodeBench" },
        { cmd: "startvpn / stopvpn", args: "[socks] [http]", cat: "core", group: "Proxy", zh: "一键开启或关闭当前终端的 ALL_PROXY / http_proxy / https_proxy", en: "Enable or disable terminal proxy environment variables" },
        { cmd: "tb", args: "[logdir] [port]", cat: "core", group: "ML", zh: "启动 TensorBoard（自动读取 TensorboardPort）", en: "Launch TensorBoard (supports TensorboardPort)" },
        { cmd: "pcat", args: "<file>", cat: "core", group: "Shell", zh: "使用 Pygments 对代码文件进行终端语法高亮输出", en: "Syntax-highlighted cat using pygmentize" },
        { cmd: "dockeradd", args: "[user]", cat: "core", group: "Docker", zh: "将指定用户加入 docker 组，实现免 sudo 使用 Docker", en: "Add user to docker group for rootless Docker commands" },
        { cmd: "uview", args: "[file.bam]", cat: "core", group: "Bio", zh: "使用 samtools 快速查看 .bam 比对文件", en: "Inspect .bam files via samtools and less" },
        { cmd: "icloudfix", args: "", cat: "core", group: "macOS", zh: "macOS 专用：重启 bird 与 cloudd 恢复卡住的 iCloud 同步", en: "macOS only: restart bird & cloudd to fix stalled iCloud syncing" },

        // Files & SSH
        { cmd: "tssh", args: "", cat: "files", group: "SSH", zh: "交互式分组搜索登录服务器，默认开启 --dragfile 拖拽上传", en: "Searchable grouped SSH login with --dragfile upload enabled" },
        { cmd: "upload", args: "", cat: "files", group: "Transfer", zh: "选择通过 trz 上传本地文件或文件夹到远程服务器", en: "Upload files or folders to remote server via trz" },
        { cmd: "download", args: "[files...]", cat: "files", group: "Transfer", zh: "无参数弹出交互式文件选择器，使用 tsz 下载文件/文件夹到本地", en: "Interactive file picker to download remote files/folders via tsz" },
        { cmd: "del", args: "<paths...>", cat: "files", group: "safe-rm", zh: "安全删除文件或文件夹到回收站（同名自动加时间戳，>10GB 提醒）", en: "Move files/folders safely to trash with timestamped deduplication" },
        { cmd: "delf", args: "<paths...>", cat: "files", group: "safe-rm", zh: "永久删除文件或文件夹（/bin/rm -rf）", en: "Permanently delete files or folders (/bin/rm -rf)" },
        { cmd: "empty_trash", args: "", cat: "files", group: "safe-rm", zh: "显示回收站占用体积，二次确认清空全部或清理 30 天前的文件", en: "Show trash size and clear everything or items older than 30 days" },
        { cmd: "code", args: "<file>", cat: "files", group: "Editor", zh: "自动识别本地或远程 SSH，使用本地 VS Code / Sublime 打开并实时同步", en: "Auto-detect local/SSH and edit files in local VS Code / Sublime" },
        { cmd: "j", args: "<keyword>", cat: "files", group: "Nav", zh: "Autojump 智能目录跳转，支持模糊关键词秒跳高频目录", en: "Autojump fuzzy directory jump by frequency" },
        { cmd: "l", args: "", cat: "files", group: "Browser", zh: "启动 joshuto 终端文件管理器（若已安装）", en: "Launch joshuto Rust terminal file browser (when installed)" },

        // Git
        { cmd: "gita", args: "[files...]", cat: "git", group: "mygit", zh: "无参数打开多选列表交互勾选暂存文件；带参数等同 git add", en: "Interactive multi-select staging when called without args; git add otherwise" },
        { cmd: "gitaa", args: "", cat: "git", group: "mygit", zh: "暂存当前目录所有改动（git add .）", en: "Stage all changes (git add .)" },
        { cmd: "gitc", args: "[msg]", cat: "git", group: "mygit", zh: "提交改动（未暂存时主动询问是否先 git add .）", en: "Interactive commit (offers git add . if nothing is staged)" },
        { cmd: "gitch", args: "[branch]", cat: "git", group: "mygit", zh: "交互式模糊搜索并切换 Git 分支", en: "Searchable interactive git branch checkout" },
        { cmd: "gitps", args: "[args...]", cat: "git", group: "mygit", zh: "自动推送当前分支至 origin（兼容 main / master / 特性分支）", en: "Push current branch to origin automatically (works on main/master/feature)" },
        { cmd: "gitpl / gitst / gitb", args: "", cat: "git", group: "mygit", zh: "常用快捷命令：git pull / git status / git branch", en: "Shortcuts for git pull, git status, and git branch" },
        { cmd: "gc", args: "[url]", cat: "git", group: "mygit", zh: "克隆仓库（无参数时交互提示输入 URL）", en: "git clone (prompts for URL if omitted)" },

        // Conda & Pip
        { cmd: "env", args: "[name]", cat: "py", group: "myenv", zh: "交互式选择并激活或退出 Conda 环境", en: "Interactive Conda environment switcher & deactivate" },
        { cmd: "lenv", args: "", cat: "py", group: "myenv", zh: "列出全部已安装的 Conda 环境", en: "List all Conda environments (conda info -e)" },
        { cmd: "cenv", args: "[name]", cat: "py", group: "myenv", zh: "创建新环境（默认 Python 3.11 + 注册 Jupyter Kernel）或克隆现有环境", en: "Create fresh env (Python 3.11 + ipykernel) or clone an existing one" },
        { cmd: "denv", args: "", cat: "py", group: "myenv", zh: "交互选择并二次确认删除 Conda 环境（内置保护防止误删 base）", en: "Interactively delete a Conda env (protects base)" },
        { cmd: "pipset", args: "", cat: "py", group: "mypip", zh: "切换 Pip 镜像源（清华/阿里/腾讯/中科大/官方 PyPI）并显示当前源", en: "Switch pip mirror (Tsinghua/Aliyun/Tencent/USTC/Official PyPI)" },
        { cmd: "pipbase", args: "", cat: "py", group: "mypip", zh: "多选批量安装 pygments、gpustat、jupyterlab、tensorboard、gdown 等基础包", en: "Multi-select install of GCR helper Python packages" },
        { cmd: "pipl / pipi / pipu", args: "[pkgs...]", cat: "py", group: "mypip", zh: "查看包；自动检测 requirements*.txt 安装；多选模糊搜索批量卸载", en: "List/show packages; auto-detect requirements*.txt; searchable multi-select uninstall" },

        // GPU & Permissions
        { cmd: "gpu", args: "", cat: "gpu", group: "mygpu", zh: "实时监控各用户 GPU 占用（gpustat -i 0.2 -p）", en: "Real-time per-user GPU monitor (gpustat -i 0.2 -p)" },
        { cmd: "nvidia", args: "", cat: "gpu", group: "mygpu", zh: "实时刷新 nvidia-smi 显卡信息", en: "Real-time nvidia-smi watcher" },
        { cmd: "pid", args: "", cat: "gpu", group: "mygpu", zh: "查看所有占用 GPU 的进程 PID（可选 sudo）", en: "Show PIDs holding GPUs via fuser (optional sudo)" },
        { cmd: "gpus", args: "", cat: "gpu", group: "mygpu", zh: "快速打印 CUDA_VISIBLE_DEVICES 环境变量名", en: "Print CUDA_VISIBLE_DEVICES variable name" },
        { cmd: "mychmod / mychown", args: "[path] [val]", cat: "gpu", group: "mypermission", zh: "交互式修改文件或目录权限/所有者（自动区分目录 -R 与 sudo）", en: "Interactive chmod / chown for files or folders (auto -R & optional sudo)" },

        // ohmytool installers
        { cmd: "install_base", args: "", cat: "tool", group: "Essential", zh: "多选一键安装 autojump、fzf、trzsz、safe-rm（显示已安装状态）", en: "Multi-select install autojump, fzf, trzsz, safe-rm with installed hints" },
        { cmd: "new_vps_help", args: "", cat: "tool", group: "Essential", zh: "新服务器从零到一推荐安装顺序指南", en: "Recommended setup sequence for a brand-new server" },
        { cmd: "install_tssh / install_trzsz", args: "", cat: "tool", group: "Files", zh: "分平台交互安装 tssh 客户端与 trzsz 文件传输工具", en: "Platform-guided installer for tssh and trzsz" },
        { cmd: "install_safe_rm / install_discard_vim", args: "", cat: "tool", group: "Files", zh: "安全下载并配置回收站 safe-rm 或远程编辑 rmate", en: "Safely install & configure safe-rm trash or rmate remote editing" },
        { cmd: "install_joshuto / install_spacevim", args: "", cat: "tool", group: "Dev", zh: "安装 joshuto 终端文件管理器或 SpaceVim", en: "Install joshuto Rust file manager or SpaceVim" },
        { cmd: "install_docker", args: "", cat: "tool", group: "Infra", zh: "Ubuntu 一键安装 Docker Engine、Compose 插件与可选 NVIDIA GPU 工具包", en: "Install Docker Engine, Compose plugin & optional NVIDIA Container Toolkit" },
        { cmd: "install_nginxproxy", args: "", cat: "tool", group: "Infra", zh: "Docker 部署 Nginx Proxy Manager（端口 81，自动 SSL）", en: "Deploy Nginx Proxy Manager (port 81, auto SSL)" },
        { cmd: "install_frp", args: "", cat: "tool", group: "Infra", zh: "交互式生成配置并部署 FRP 服务端 (frps) 或客户端 (frpc)", en: "Interactive wizard to configure & deploy FRP server (frps) or client (frpc)" },
        { cmd: "install_vpn / install_xui / install_xrayr", args: "", cat: "tool", group: "Proxy", zh: "部署 Clash Docker 代理、X-UI 面板或 XrayR 服务", en: "Deploy Clash proxy container, X-UI panel, or XrayR" },
        { cmd: "install_overleaf / install_cloudreve", args: "", cat: "tool", group: "Apps", zh: "一键生成 Compose 并部署私有 Overleaf 协作平台或 Cloudreve 网盘", en: "Deploy self-hosted Overleaf Community Edition or Cloudreve cloud drive" },
        { cmd: "install_jellyfin / install_qbittorrent / install_image", args: "", cat: "tool", group: "Media", zh: "部署 Jellyfin 影视库、qBittorrent 下载器或兰空图床 Lsky-Pro", en: "Deploy Jellyfin media server, qBittorrent, or Lsky-Pro image host" },
        { cmd: "install_serverstatus / install_copypaste / install_deepl", args: "", cat: "tool", group: "Apps", zh: "部署 Ward 状态监控、MicroBin 加密剪贴板或 DeepL 翻译服务", en: "Deploy Ward monitor, MicroBin pastebin, or DeepL translator" },
        { cmd: "install_PBShelper / install_htop_wo_sudo / install_samtools", args: "", cat: "tool", group: "Research", zh: "HPC/NSCC 科研助手：PBS 作业管理、无 root htop 与 samtools", en: "Research & HPC helpers: PBShelper, rootless htop, and samtools" },

        // Environment Variables
        { cmd: "SHOW_GCR_INFO=true", args: "", cat: "env", group: "~/.zshrc", zh: "每次启动终端时展示 GCR Logo 与核心命令速查", en: "Show GCR banner and quick command reference on startup" },
        { cmd: "CHECK_GCR_UPDATE=true", args: "", cat: "env", group: "~/.zshrc", zh: "后台静默检查更新（绝不阻塞终端启动）；可配 AUTO_GCR_UPDATE=true 自动升级", en: "Non-blocking background update check (pair with AUTO_GCR_UPDATE=true)" },
        { cmd: "SAFE_RM_TRASH", args: "=$HOME/.Trash", cat: "env", group: "~/.zshrc", zh: "自定义 safe-rm 回收站目录路径", en: "Custom trash directory path for safe-rm" },
        { cmd: "RmatePort / JupyterPort / TensorboardPort", args: "", cat: "env", group: "~/.zshrc", zh: "分别固定远程 code、jp、tb 的默认监听端口", en: "Set default ports for remote code, jp, and tb" },
        { cmd: "GCR_NO_ANIM=1 / NO_COLOR=1", args: "", cat: "env", group: "~/.zshrc", zh: "关闭终端动画或全局关闭 ANSI 彩色输出", en: "Disable animations or ANSI colors globally" }
    ];

    let lang = localStorage.getItem("gcr_lang") || "zh";
    let theme = localStorage.getItem("gcr_theme") || "dark";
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
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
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
            showToast(lang === "zh" ? `已复制: ${text.slice(0, 48)}${text.length > 48 ? "…" : ""}` : `Copied: ${text.slice(0, 48)}${text.length > 48 ? "…" : ""}`);
            if (btn) {
                const orig = btn.innerHTML;
                btn.classList.add("copied");
                btn.textContent = lang === "zh" ? "✓ 已复制" : "✓ Copied";
                setTimeout(() => {
                    btn.classList.remove("copied");
                    btn.innerHTML = orig;
                }, 1600);
            }
        } catch {
            showToast(lang === "zh" ? "复制失败，请手动选中复制" : "Copy failed — please select manually");
        }
    }

    function applyTheme(t) {
        theme = t;
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("gcr_theme", theme);
        const sun = document.getElementById("icon-sun");
        const moon = document.getElementById("icon-moon");
        if (sun && moon) {
            sun.style.display = theme === "dark" ? "block" : "none";
            moon.style.display = theme === "light" ? "block" : "none";
        }
    }

    function applyLang(l) {
        lang = l;
        document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
        localStorage.setItem("gcr_lang", lang);

        document.querySelectorAll("[data-zh][data-en]").forEach(el => {
            const val = el.getAttribute(`data-${lang}`);
            if (val !== null) {
                if (el.tagName === "INPUT") {
                    el.placeholder = val;
                } else if (el.hasAttribute("data-html")) {
                    el.innerHTML = val;
                } else {
                    el.textContent = val;
                }
            }
        });

        document.querySelectorAll(".lang-btn").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.langBtn === lang);
        });

        // Update PDF manual download link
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
                ? `显示 ${filtered.length} / ${COMMANDS.length} 条命令 · 点击任意条目即可复制`
                : `Showing ${filtered.length} / ${COMMANDS.length} commands · Click any entry to copy`;
        }

        if (!filtered.length) {
            grid.innerHTML = `<div class="empty-state">${lang === "zh" ? "未找到匹配的命令，请换个关键词试试。" : "No matching commands found. Try another keyword."}</div>`;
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
                <svg class="cmd-copy-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="9" y="9" width="13" height="13" rx="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
            </button>
        `).join("");

        grid.querySelectorAll(".cmd-item").forEach(btn => {
            btn.addEventListener("click", () => copyText(btn.dataset.copy));
        });
    }

    // Modal logic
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

    // Bind events
    document.querySelectorAll(".lang-btn").forEach(btn => {
        btn.addEventListener("click", () => applyLang(btn.dataset.langBtn));
    });

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
        themeBtn.addEventListener("click", () => applyTheme(theme === "dark" ? "light" : "dark"));
    }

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

    // Global keyboard shortcuts: / focuses command search, Esc closes modal
    document.addEventListener("keydown", e => {
        if (e.key === "Escape") {
            closeConfigModal();
            if (document.activeElement === searchInput) {
                searchInput.blur();
            }
        } else if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
            if (searchInput) {
                e.preventDefault();
                searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
                setTimeout(() => searchInput.focus(), 200);
            }
        }
    });

    // Scroll spy for navbar links
    const sections = ["overview", "install", "guide", "commands", "faq"];
    const navLinks = document.querySelectorAll(".nav-links a");
    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;
                    navLinks.forEach(a => {
                        a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
                    });
                }
            });
        },
        { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
    });

    // Init
    applyTheme(theme);
    applyLang(lang);
})();
