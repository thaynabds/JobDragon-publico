// 中文可视化教程。机器翻译，需由母语人士校对。
import type { Tutorial } from "../conteudo";

export const zh: Tutorial = {
  promptTitulo: "可直接用于您的 AI 的提示词",
  promptIntro: "复制这段文字，粘贴到已连接 Job Dragon MCP 的 AI 中。它会一步步帮您更新账户，并在发送任何内容前请您确认。提示词本身为葡萄牙语。",
  copiar: "复制",
  copiado: "已复制",
  titulo: "如何使用 Job Dragon",
  intro: "分三部分：连接您的 AI，让 Job Dragon 在您的掌控下协助投递申请，并让它监控招聘网站。",
  visao: ["👤 您", "🐉 Job Dragon", "🤖 您的 AI", "🌐 招聘网站"],
  ligacao: "可视化教程",
  partes: [
    {
      id: "ia",
      titulo: "1. 连接您的 AI（MCP）",
      intro: "连接 AI 后，您可以用日常语言提问：“列出我的职位”“申请最好的那些”“监控这些来源”。",
      fluxo: ["⚙️ 设置：创建令牌", "🖥️ 终端：连接", "🤖 AI 在 Job Dragon 中操作"],
      passos: [
        {
          titulo: "创建令牌",
          texto: "打开 设置 → 集成与访问令牌 → 创建令牌（名称：“Claude 的 MCP”）。立即复制：它只会显示一次。",
        },
        {
          titulo: "连接 AI",
          texto: "在项目文件夹中打开终端，运行下面的命令。它会要求输入令牌，且不会显示您输入的内容。根据您使用的应用，把 claude-desktop 替换为 claude-code、cursor 或 json。",
          codigo: "node scripts/conectar-mcp.mjs --cliente claude-desktop",
        },
        {
          titulo: "测试",
          texto: "重启 AI 并提问：“列出我在 Job Dragon 的职位”。如果它显示了列表，说明已连接成功。",
        },
      ],
      aviso: "切勿把令牌粘贴到 AI 聊天框或终端命令中：拥有令牌的人可以操作您的账户。",
    },
    {
      id: "candidatura",
      titulo: "2. 自动投递",
      intro: "您批准职位后，Job Dragon 会准备申请。扩展程序负责填写表单；是否提交由您决定。",
      fluxo: ["🔎 职位已批准", "📝 扩展程序填写", "👀 您检查", "📨 已提交"],
      passos: [
        {
          titulo: "安装扩展程序",
          texto: "在 Chrome 中打开 chrome://extensions，开启“开发者模式”，点击“加载已解压的扩展程序”。选择项目中的 extensao-navegador 文件夹。",
        },
        {
          titulo: "设置扩展程序",
          texto: "在其选项中填写 https://jobdragon.works 和您的令牌。然后点击“允许一键投递”。",
        },
        {
          titulo: "选择职位",
          texto: "在“审核队列”中批准想要的职位，它们会进入“自动投递”。",
        },
        {
          titulo: "投递",
          texto: "在“自动投递”中点击“投递”。职位会在新标签页中打开，扩展程序用您的资料填写表单。",
        },
        {
          titulo: "检查并提交",
          texto: "检查回答，然后在招聘网站上点击提交。自动提交只有在完成几次一键确认后才能开启，而且您需要在看到提示后自行选择开启。",
        },
      ],
      aviso: "扩展程序绝不会填写密码、验证码（CAPTCHA）、同意选项、银行卡或银行信息。它只填写其余内容，遇到验证码时会停止。",
    },
    {
      id: "vigiar",
      titulo: "3. 监控招聘网站",
      intro: "您登记公司的招聘网站，Job Dragon 会不定期检查。符合您条件的新职位会进入“审核队列”。",
      fluxo: ["🌐 公司网站", "🔑 关键词筛选", "⏱️ 定时检查", "📥 审核队列"],
      passos: [
        {
          titulo: "打开“监控的来源”",
          texto: "在菜单中点击“监控的来源”。",
        },
        {
          titulo: "添加来源",
          texto: "为它起个名字，选择类型，并填写 board 或地址（例如：nubank）。可以一次添加多个。",
        },
        {
          titulo: "选择关键词和频率",
          texto: "“java 开发, 后端”这类关键词只会放行您关心的职位。频率决定 Job Dragon 何时再次检查。",
        },
        {
          titulo: "关联到资料",
          texto: "在“使用这些来源的资料”中，把来源关联到资料。只有这样，找到的职位才会显示给该资料。",
        },
        {
          titulo: "随时跟进",
          texto: "需要时使用“暂停”“继续”“立即收集”和“历史记录”。通过 AI，您可以说：“监控这些来源，并告诉我有新职位”。",
        },
      ],
      aviso: "Job Dragon 只读取招聘网站上公开的职位。它不会自行投递：任何提交前您都需要先审核。",
    },
  ],
};
