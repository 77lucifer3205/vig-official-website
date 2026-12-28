/* ============================================================
   VIG 官网 · 内容数据中心 (js/data.js)
   ------------------------------------------------------------
   【队友日常改文案、改专业介绍、换图片，90% 的修改只需改本文件！】
   改完保存后直接刷新浏览器即可生效，无需任何编译打包步骤。
   注意：请严格遵守品牌红线，统一使用「唯基国际健康管理学院 / VIG」，不得出现历史旧称或历史缩写。
============================================================ */

window.VIG_DATA = {
  /* 01 · 首页五个轮播主题（与 index.html 中的 .hero-slide-layer 顺序一致） */
  heroData: [
    {
      k: 'HAIKOU UNIVERSITY OF ECONOMICS · VIG',
      t: '未来健康<em>国际商科新视界</em>', tEn: 'Future Health<em>Global Vision</em>',
      href: '#s03', cta: '选择报考路径', ctaEn: 'Choose Pathway'
    },
    {
      k: 'INDUSTRY PARTNERSHIPS',
      t: 'VIG EP<em>校企联合培养班</em>', tEn: 'VIG EP<em>Industry Co-op</em>',
      href: '#s05', cta: '了解产教融合', ctaEn: 'Explore Partnerships'
    },
    {
      k: 'INTERNATIONAL RESEARCH',
      t: '跨境康养<em>Redesign At iHome</em>', tEn: 'Cross-Border Care<em>Redesign At iHome</em>',
      href: '#s06', cta: '了解项目', ctaEn: 'View Project'
    },
    {
      k: 'VIG CHALLENGE',
      t: '唯基未来产业<em>创新挑战赛</em>', tEn: 'VIG Future Industry<em>Challenge</em>',
      href: '#s08', cta: '查看赛事', ctaEn: 'Explore Events'
    },
    {
      k: 'LEARNING & SUPPORT',
      t: '唯基研修<em>国际研学与伴学</em>', tEn: 'VIG Academy<em>Study Tours & Support</em>',
      href: '#s07', cta: '了解唯基研修', ctaEn: 'Explore the Academy'
    }
  ],

  /* 03 · 招生专业二级页数据库（严格对应 2027 级：4本科 + 7专科 + 国际 + 贯通） */
  tracksDB: {
    bk: [
      { name: '健康服务与管理（本科）', desc: '聚焦现代健康管理、医疗服务运营与数智健康分析，培养大健康核心管理人才。', img: 'assets/health_01.jpg' },
      { name: '电子商务（本科）',       desc: '围绕大健康数字商业、跨境电商与新消费品牌商业化增长实战。',               img: 'assets/s_sky.jpg' },
      { name: '市场营销（本科）',       desc: '深耕大健康品牌策划、用户增长策略与现代国际化商业咨询。',                   img: 'assets/wellness_01.jpg' },
      { name: '人力资源管理（本科）',   desc: '培养数智化组织治理、跨文化人才发展与康养服务团队管理专才。',               img: 'assets/arch_01.jpg' }
    ],
    zk: [
      { name: '健康管理（专科）',               desc: '掌握健康评估、慢病干预与康养机构一线实务运营核心能力。',         img: 'assets/campus_01.jpg' },
      { name: '医疗器械维护与管理（专科）',     desc: '医工交叉实训导向，聚焦医疗与康养设备运维及行业认证。',           img: 'assets/s_city.jpg' },
      { name: '智慧健康养老服务与管理（专科）', desc: '融合适老化科技与高品质康养运营，对接国内外标杆康养集团。',       img: 'assets/s_forest.jpg' },
      { name: '康复治疗技术（专科）',           desc: '强化现代康复临床实操技术与校企实践基地跟岗培养。',               img: 'assets/s_nature2.jpg' },
      { name: '电子商务（专科）',               desc: '实战导向的新媒体内容电商、直播运营与私域转化培养。',             img: 'assets/s_sky.jpg' },
      { name: '市场营销（专科）',               desc: '真实商业项目演练，打造一线商务拓展与品牌传播执行力。',           img: 'assets/s_canal.jpg' },
      { name: '现代家政服务与管理（专科）',     desc: '面向现代高端家庭的健康生活管家与高品质机构服务管理。',           img: 'assets/hero_main.jpg' }
    ],
    intl: [
      { name: '德国护理定向培养通道',       desc: '对接德国高标准护理与康养教育体系，强化语言与国际职业资格衔接。',     img: 'assets/s_arch2.jpg' },
      { name: '国际留学生项目（乌克兰等）', desc: '面向海外学子提供双语课程体系、海岛校园融入与跨文化学业支持。',       img: 'assets/s_canal.jpg' },
      { name: '海外本硕直通与学分互认',     desc: '联动英国、澳大利亚、瑞士合作院校，规划清晰的海外升学通道。',         img: 'assets/global_horizon.jpg' }
    ],
    link: [
      { name: '3+2 专本贯通专业', desc: '清晰稳定的分段培养与课程互认，平稳完成本科学历跃升。',       img: 'assets/arch_01.jpg' },
      { name: '职业本科专业规划', desc: '高层次应用技术与一线管理双素养并重，直通大健康核心岗位。',   img: 'assets/wellness_01.jpg' },
      { name: '单独招生专业通道', desc: '分类考试、技能特长导向的快捷报考路径。',                     img: 'assets/campus_01.jpg' },
      { name: '2027 官方招生简章', desc: '一站查阅 11 大专业招生计划、奖助学金体系与报考日程。',       img: 'assets/health_01.jpg' }
    ]
  },

  /* 03 · 专业二级页底部三段式视频预览说明（后续接入真实 MP4 时可直接扩展 url 字段） */
  vidNotes: [
    ['VIDEO 01 · 学院全景', '海口经济学院与唯基国际健康管理学院全景介绍（中英双语字幕）'],
    ['VIDEO 02 · 专业背景', '紧扣海南自贸港与大健康产业发展趋势的专业设立背景解读'],
    ['VIDEO 03 · 培养方向', '核心课程模块、企业实战路径与毕业就业 / 升学方向详解']
  ],

  /* 05 · 产教融合 01~06 瑞士极简索引展示数据（isVideo 控制右侧画窗是否呈现播放镜片） */
  aw5Data: [
    { isVideo: false, short: '合作伙伴',   topic: 'Strategic Industry Partners',  title: '大健康与现代服务签约伙伴矩阵', desc: '携手一龄集团、头部康养与数字科技名企，构建高规格校企资源池。', img: 'assets/s_city.jpg' },
    { isVideo: true,  short: 'VIG EP 班',  topic: 'VIG EP Joint-Training Cohort', title: 'VIG EP 校企联合培养项目班',     desc: '与行业领军企业开设定制培养班，实现课程共建、导师共育与就业直通。', img: 'assets/wellness_01.jpg' },
    { isVideo: true,  short: 'VIG Lab',    topic: 'VIG Lab Co-Creation Studio',   title: 'VIG Lab 唯基师生共创工坊',      desc: '跨学科师生共创实验室，承接真实产业研发与服务设计课题。',         img: 'assets/arch_01.jpg' },
    { isVideo: true,  short: 'Clinic+',    topic: 'VIG Clinic+ Care Operations',  title: 'VIG Clinic+ 医康运营共创计划',  desc: '深入现代化健康管理与康养一线，掌握标准化服务与运营闭环。',       img: 'assets/health_01.jpg' },
    { isVideo: true,  short: 'In Action',  topic: 'VIG In Action Brand Sprint',   title: 'VIG In Action 健康品牌实战',    desc: '围绕大健康消费品牌开展全链路策划、内容电商与增长操盘。',         img: 'assets/challenge_camp1.jpg' },
    { isVideo: false, short: '校企开放通道', topic: 'Open Industry Collaboration',  title: '校企合作开放通道',              desc: '面向行业伙伴开放课程共建、企业导师聘任与实习基地合作。',         img: 'assets/campus_01.jpg' }
  ],

  /* 08 · 创新挑战赛 01~04（唯基未来产业创新挑战赛四幕三屏海报画廊） */
  evData: [
    {
      label: '唯基未来产业创新挑战赛',
      topic: 'VIG Future Industry Challenge',
      title: '唯基未来产业创新挑战赛 · 青年创意直面产业考场',
      desc: '头部大健康企业出题，学生团队历经多轮打磨，面向企业高管呈现真实商业解法。',
      img: 'assets/challenge_stage.jpg'
    },
    {
      label: '唯基未来产业实战训练营',
      topic: 'VIG Bootcamp · 48-Hour Sprint',
      title: '唯基未来产业实战训练营 · 48 小时高密度跨学科共创',
      desc: '行业导师驻场深度辅导，围绕大健康与康养痛点完成实地调研与商业原型搭建。',
      img: 'assets/challenge_camp1.jpg'
    },
    {
      label: '商业路演',
      topic: 'Live Pitch & Executive Jury',
      title: '商业提案路演 · 企业高管与投资人直评',
      desc: '学生团队登台阐述商业闭环与增长逻辑，直面行业创始人与投资人提问验收。',
      img: 'assets/challenge_pitch.jpg'
    },
    {
      label: '荣耀孵化',
      topic: 'Awards & Venture Incubation',
      title: '荣耀颁奖盛典 · 优胜方案对接创投孵化基金',
      desc: '获奖项目收获企业荣誉背书，并获得学院创投孵化基金与真实渠道落地陪跑支持。',
      img: 'assets/challenge_award.jpg'
    }
  ]
};
