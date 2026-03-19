// 简历自动填写 - 内容脚本
(function() {
  'use strict';
  
  // 字段映射配置 - 自动识别常见表单字段名
  const fieldMappings = {
    name: [
      'name', '姓名', 'xingming', 'userName', 'user_name', 'fullName', 'full_name', 
      'realName', 'real_name', 'truename', 'trueName', 'empName', 'applicantName'
    ],
    phone: [
      'phone', 'tel', 'mobile', '电话', '手机', 'dianhua', 'shouji', 'userPhone', 
      'user_phone', 'phoneNumber', 'phone_number', 'contactPhone', 'contact_phone',
      'mobilePhone', 'cellphone', 'telphone', 'linkTel'
    ],
    email: [
      'email', '邮箱', 'mail', 'youxiang', 'userEmail', 'user_email', 'userMail',
      'mailAddress', 'mail_address', 'emailAddress', 'contactEmail'
    ],
    intro: [
      'intro', 'introduction', '自我介绍', '自我评价', '自我简介', 'profile', 
      'about', 'summary', 'desc', 'description', 'selfIntro', 'self_intro',
      '个人简介', '自述', '自我描述'
    ],
    skills: [
      'skills', 'skill', '技能', '技术', 'ability', '专长', '特长', 'expert',
      'expertise', 'competence', 'skillSet', 'skill_set', '专业技能', '技术技能'
    ],
    // 学历相关
    degree: ['degree', '学历', 'xueli', 'edu', 'eduLevel', 'educationLevel', 'xuewei'],
    school: ['school', '学校', 'gradSchool', 'university', 'college', 'schoolName', 'schoolName'],
    major: ['major', '专业', 'zhuanye', 'profession'],
    college: ['college', '学院', 'xueyuan', 'department'],
    studyType: ['studyType', '学习形式', 'studyForm', 'eduType', '全日制'],
    startDate: ['start', 'begin', '入学', '开始时间', 'startDate', 'start_date'],
    endDate: ['end', '毕业', '结束时间', 'endDate', 'end_date', 'graduateDate'],
    // 工作经历相关
    company: ['company', '公司', 'gongsi', 'corp', 'enterprise', 'employer', 'workUnit'],
    position: ['position', '岗位', 'gangwei', 'job', 'title', 'jobTitle', 'role', 'zhiwei'],
    content: ['content', '工作内容', '职责', 'description', 'duty', 'responsibility', 'gongzuoneirong', '工作描述']
  };
  
  let resumeData = null;
  let isProcessing = false;
  
  // 从存储获取简历数据
  function loadResumeData() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(['resumeData'], function(result) {
        resolve(result.resumeData || null);
      });
    });
  }
  
  // 查找页面上的表单字段
  function findFormFields() {
    const fields = {
      name: null,
      phone: null,
      email: null,
      intro: null,
      skills: null,
      degree: null,
      school: null,
      major: null,
      college: null,
      company: null,
      position: null,
      content: null
    };
    
    const inputs = document.querySelectorAll('input, textarea, select');
    
    inputs.forEach(input => {
      const name = (input.name || '').toLowerCase();
      const id = (input.id || '').toLowerCase();
      const placeholder = (input.placeholder || '').toLowerCase();
      const label = findLabel(input);
      
      for (const [fieldType, keywords] of Object.entries(fieldMappings)) {
        if (fields[fieldType]) continue;
        
        for (const keyword of keywords) {
          if (name.includes(keyword) || id.includes(keyword) || 
              placeholder.includes(keyword) || label.includes(keyword)) {
            fields[fieldType] = input;
            break;
          }
        }
      }
    });
    
    return fields;
  }
  
  // 查找关联的label文字
  function findLabel(input) {
    if (input.id) {
      const label = document.querySelector(`label[for="${input.id}"]`);
      if (label) return label.textContent.toLowerCase();
    }
    
    let parent = input.parentElement;
    while (parent) {
      if (parent.tagName === 'LABEL') {
        return parent.textContent.toLowerCase();
      }
      parent = parent.parentElement;
    }
    
    let prev = input.previousElementSibling;
    if (prev && (prev.tagName === 'LABEL' || prev.tagName === 'SPAN' || prev.tagName === 'DIV')) {
      return prev.textContent.toLowerCase();
    }
    
    return '';
  }
  
  // 填充单个字段
  function fillField(input, value) {
    if (!input || !value) return false;
    
    if (input.tagName === 'SELECT') {
      return trySelectOption(input, value);
    } else {
      input.value = value;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }
  }
  
  // 尝试为下拉框选择合适的选项
  function trySelectOption(select, value) {
    const options = Array.from(select.options);
    const searchText = value.toLowerCase();
    
    for (const option of options) {
      if (option.text.toLowerCase().includes(searchText)) {
        select.value = option.value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      }
    }
    return false;
  }
  
  // 填充基础信息
  function fillBasicInfo(fields) {
    if (!resumeData) return 0;
    
    let filledCount = 0;
    
    if (fields.name && resumeData.name) {
      fillField(fields.name, resumeData.name);
      filledCount++;
    }
    if (fields.phone && resumeData.phone) {
      fillField(fields.phone, resumeData.phone);
      filledCount++;
    }
    if (fields.email && resumeData.email) {
      fillField(fields.email, resumeData.email);
      filledCount++;
    }
    if (fields.intro && resumeData.intro) {
      fillField(fields.intro, resumeData.intro);
      filledCount++;
    }
    if (fields.skills && resumeData.skills) {
      fillField(fields.skills, resumeData.skills);
      filledCount++;
    }
    
    return filledCount;
  }
  
  // 填充学历信息（第一条）
  function fillEducation(fields) {
    if (!resumeData || !resumeData.education || resumeData.education.length === 0) return 0;
    
    let filledCount = 0;
    const edu = resumeData.education[0]; // 使用第一条学历
    
    if (fields.degree && edu.degree) {
      if (fillField(fields.degree, edu.degree)) filledCount++;
    }
    if (fields.school && edu.school) {
      if (fillField(fields.school, edu.school)) filledCount++;
    }
    if (fields.major && edu.major) {
      if (fillField(fields.major, edu.major)) filledCount++;
    }
    if (fields.college && edu.college) {
      if (fillField(fields.college, edu.college)) filledCount++;
    }
    if (fields.studyType && edu.studyType) {
      if (fillField(fields.studyType, edu.studyType)) filledCount++;
    }
    if (fields.startDate && edu.startDate) {
      if (fillField(fields.startDate, edu.startDate)) filledCount++;
    }
    if (fields.endDate && edu.endDate) {
      if (fillField(fields.endDate, edu.endDate)) filledCount++;
    }
    
    return filledCount;
  }
  
  // 填充工作经历（第一条）
  function fillExperience(fields) {
    if (!resumeData || !resumeData.experience || resumeData.experience.length === 0) return 0;
    
    let filledCount = 0;
    const exp = resumeData.experience[0]; // 使用第一条工作经历
    
    if (fields.company && exp.company) {
      if (fillField(fields.company, exp.company)) filledCount++;
    }
    if (fields.position && exp.position) {
      if (fillField(fields.position, exp.position)) filledCount++;
    }
    if (fields.content && exp.content) {
      if (fillField(fields.content, exp.content)) filledCount++;
    }
    if (fields.startDate && exp.startDate) {
      if (fillField(fields.startDate, exp.startDate)) filledCount++;
    }
    if (fields.endDate && exp.endDate) {
      if (fillField(fields.endDate, exp.endDate)) filledCount++;
    }
    
    return filledCount;
  }
  
  // 创建浮动提示按钮
  function createFloatingButton() {
    const btn = document.createElement('div');
    btn.id = 'resume-fill-btn';
    btn.innerHTML = `
      <div class="resume-btn-content">
        <span class="resume-btn-icon">📝</span>
        <span class="resume-btn-text">一键填写简历</span>
      </div>
    `;
    
    btn.addEventListener('click', handleFillClick);
    
    btn.style.cssText = `
      position: fixed;
      bottom: 30px;
      right: 30px;
      z-index: 999999;
      background: linear-gradient(135deg, #4a90d9, #3a7bc8);
      color: white;
      padding: 14px 20px;
      border-radius: 30px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      box-shadow: 0 4px 15px rgba(74, 144, 217, 0.4);
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;
    
    btn.onmouseenter = () => {
      btn.style.transform = 'translateY(-2px)';
      btn.style.boxShadow = '0 6px 20px rgba(74, 144, 217, 0.5)';
    };
    btn.onmouseleave = () => {
      btn.style.transform = 'translateY(0)';
      btn.style.boxShadow = '0 4px 15px rgba(74, 144, 217, 0.4)';
    };
    
    document.body.appendChild(btn);
  }
  
  // 处理点击填写
  async function handleFillClick() {
    if (isProcessing) return;
    isProcessing = true;
    
    const btn = document.getElementById('resume-fill-btn');
    if (btn) {
      btn.innerHTML = `
        <div class="resume-btn-content">
          <span class="resume-btn-icon">⏳</span>
          <span class="resume-btn-text">填写中...</span>
        </div>
      `;
    }
    
    // 查找字段并填写
    const fields = findFormFields();
    
    const basicCount = fillBasicInfo(fields);
    const eduCount = fillEducation(fields);
    const expCount = fillExperience(fields);
    
    const totalCount = basicCount + eduCount + expCount;
    
    setTimeout(() => {
      if (btn) {
        btn.innerHTML = `
          <div class="resume-btn-content">
            <span class="resume-btn-icon">✅</span>
            <span class="resume-btn-text">已填写 ${totalCount} 项</span>
          </div>
        `;
        
        setTimeout(() => {
          if (btn && btn.parentNode) {
            btn.parentNode.removeChild(btn);
          }
          isProcessing = false;
        }, 3000);
      }
    }, 500);
  }
  
  // 检测是否为招聘相关页面
  function isJobPage() {
    const url = window.location.href.toLowerCase();
    const keywords = [
      'zhaopin', 'job', 'career', 'hire', 'recruit', 'apply', 
      '职位', '招聘', '求职', '简历', '入职', 'job fair',
      'boss', 'liepin', 'zhilian', 'lagou', '51job', 'chinahr'
    ];
    
    for (const keyword of keywords) {
      if (url.includes(keyword)) return true;
    }
    
    const title = document.title.toLowerCase();
    for (const keyword of keywords) {
      if (title.includes(keyword)) return true;
    }
    
    const hasForm = document.querySelector('form');
    const hasResumeFields = findFormFields();
    const foundFields = Object.values(hasResumeFields).filter(f => f !== null).length;
    
    return foundFields >= 2;
  }
  
  // 初始化插件
  async function init() {
    resumeData = await loadResumeData();
    
    if (!resumeData) {
      console.log('简历自动填写：未找到保存的简历信息');
      return;
    }
    
    if (!isJobPage()) {
      return;
    }
    
    setTimeout(() => {
      const fields = findFormFields();
      const foundCount = Object.values(fields).filter(f => f !== null).length;
      
      if (foundCount >= 2) {
        createFloatingButton();
      }
    }, 1500);
  }
  
  // 监听页面变化（SPA应用）
  let lastUrl = location.href;
  new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      const oldBtn = document.getElementById('resume-fill-btn');
      if (oldBtn) oldBtn.remove();
      
      setTimeout(init, 1000);
    }
  }).observe(document.body, { subtree: true, childList: true });
  
  // 启动
  init();
})();
