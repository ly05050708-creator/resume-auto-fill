document.addEventListener('DOMContentLoaded', function() {
  // 初始化
  loadResume();
  
  // 绑定事件
  document.getElementById('saveBtn').addEventListener('click', saveResume);
  document.getElementById('clearBtn').addEventListener('click', clearResume);
  document.getElementById('addEducation').addEventListener('click', addEducation);
  document.getElementById('addExperience').addEventListener('click', addExperience);
});

// 学历模板
function createEducationCard(data = {}, index = 0) {
  const card = document.createElement('div');
  card.className = 'edu-card';
  card.dataset.index = index;
  
  const degreeOptions = ['大专', '本科', '硕士', '博士', '其他'];
  const studyTypeOptions = ['全日制', '非全日制', '成人教育', '网络教育', '自学考试', '其他'];
  
  let degreeOptionsHtml = degreeOptions.map(d => 
    `<option value="${d}" ${data.degree === d ? 'selected' : ''}>${d}</option>`
  ).join('');
  
  let studyOptionsHtml = studyTypeOptions.map(s => 
    `<option value="${s}" ${data.studyType === s ? 'selected' : ''}>${s}</option>`
  ).join('');
  
  card.innerHTML = `
    <div class="card-header">
      <span class="card-title">学历 ${index + 1}</span>
      <button type="button" class="btn-remove" onclick="removeEducation(this)">删除</button>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>学历</label>
        <select name="edu_degree" class="edu-degree">
          <option value="">请选择</option>
          ${degreeOptionsHtml}
        </select>
      </div>
      <div class="form-group">
        <label>学习形式</label>
        <select name="edu_studyType" class="edu-studyType">
          <option value="">请选择</option>
          ${studyOptionsHtml}
        </select>
      </div>
    </div>
    <div class="form-group">
      <label>学校名称</label>
      <input type="text" name="edu_school" class="edu-school" placeholder="请输入学校名称" value="${data.school || ''}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>入学年月</label>
        <input type="month" name="edu_startDate" class="edu-startDate" value="${data.startDate || ''}">
      </div>
      <div class="form-group">
        <label>毕业年月</label>
        <input type="month" name="edu_endDate" class="edu-endDate" value="${data.endDate || ''}">
      </div>
    </div>
    <div class="form-group">
      <label>专业</label>
      <input type="text" name="edu_major" class="edu-major" placeholder="请输入专业" value="${data.major || ''}">
    </div>
    <div class="form-group">
      <label>学院</label>
      <input type="text" name="edu_college" class="edu-college" placeholder="请输入学院" value="${data.college || ''}">
    </div>
  `;
  
  return card;
}

// 工作经历模板
function createExperienceCard(data = {}, index = 0) {
  const card = document.createElement('div');
  card.className = 'exp-card';
  card.dataset.index = index;
  
  card.innerHTML = `
    <div class="card-header">
      <span class="card-title">工作经历 ${index + 1}</span>
      <button type="button" class="btn-remove" onclick="removeExperience(this)">删除</button>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>开始时间</label>
        <input type="month" name="exp_startDate" class="exp-startDate" value="${data.startDate || ''}">
      </div>
      <div class="form-group">
        <label>结束时间</label>
        <input type="month" name="exp_endDate" class="exp-endDate" value="${data.endDate || ''}">
      </div>
    </div>
    <div class="form-group">
      <label>公司名称</label>
      <input type="text" name="exp_company" class="exp-company" placeholder="请输入公司名称" value="${data.company || ''}">
    </div>
    <div class="form-group">
      <label>岗位</label>
      <input type="text" name="exp_position" class="exp-position" placeholder="请输入岗位名称" value="${data.position || ''}">
    </div>
    <div class="form-group">
      <label>工作内容</label>
      <textarea name="exp_content" class="exp-content" rows="3" placeholder="请描述工作内容">${data.content || ''}</textarea>
    </div>
  `;
  
  return card;
}

// 添加学历
function addEducation(data = {}) {
  const list = document.getElementById('educationList');
  const index = list.children.length;
  list.appendChild(createEducationCard(data, index));
  updateCardNumbers();
}

// 删除学历
window.removeEducation = function(btn) {
  const card = btn.closest('.edu-card');
  card.remove();
  updateCardNumbers();
};

// 添加工作经历
function addExperience(data = {}) {
  const list = document.getElementById('experienceList');
  const index = list.children.length;
  list.appendChild(createExperienceCard(data, index));
  updateCardNumbers();
}

// 删除工作经历
window.removeExperience = function(btn) {
  const card = btn.closest('.exp-card');
  card.remove();
  updateCardNumbers();
};

// 更新卡片编号
function updateCardNumbers() {
  document.querySelectorAll('.edu-card').forEach((card, i) => {
    card.querySelector('.card-title').textContent = `学历 ${i + 1}`;
    card.dataset.index = i;
  });
  document.querySelectorAll('.exp-card').forEach((card, i) => {
    card.querySelector('.card-title').textContent = `工作经历 ${i + 1}`;
    card.dataset.index = i;
  });
}

// 加载简历数据
function loadResume() {
  chrome.storage.sync.get(['resumeData'], function(result) {
    if (result.resumeData) {
      const data = result.resumeData;
      
      // 基本信息
      document.getElementById('name').value = data.name || '';
      document.getElementById('phone').value = data.phone || '';
      document.getElementById('email').value = data.email || '';
      document.getElementById('intro').value = data.intro || '';
      document.getElementById('skills').value = data.skills || '';
      
      // 学历信息
      const eduList = document.getElementById('educationList');
      if (data.education && data.education.length > 0) {
        data.education.forEach(edu => addEducation(edu));
      } else {
        addEducation(); // 添加一个空的
      }
      
      // 工作经历
      const expList = document.getElementById('experienceList');
      if (data.experience && data.experience.length > 0) {
        data.experience.forEach(exp => addExperience(exp));
      } else {
        addExperience(); // 添加一个空的
      }
      
      showStatus('简历信息已加载', 'info');
    } else {
      // 默认添加一个空的
      addEducation();
      addExperience();
    }
  });
}

// 保存简历
function saveResume() {
  // 收集基本信息
  const resumeData = {
    name: document.getElementById('name').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    email: document.getElementById('email').value.trim(),
    intro: document.getElementById('intro').value.trim(),
    skills: document.getElementById('skills').value.trim(),
    education: [],
    experience: []
  };
  
  // 验证必填字段
  if (!resumeData.name || !resumeData.phone || !resumeData.email) {
    showStatus('请填写姓名、电话号码和邮箱', 'error');
    return;
  }
  
  // 收集学历信息
  document.querySelectorAll('.edu-card').forEach(card => {
    const edu = {
      degree: card.querySelector('.edu-degree').value,
      studyType: card.querySelector('.edu-studyType').value,
      school: card.querySelector('.edu-school').value.trim(),
      startDate: card.querySelector('.edu-startDate').value,
      endDate: card.querySelector('.edu-endDate').value,
      major: card.querySelector('.edu-major').value.trim(),
      college: card.querySelector('.edu-college').value.trim()
    };
    // 只保存有内容的学历
    if (edu.degree || edu.school || edu.major) {
      resumeData.education.push(edu);
    }
  });
  
  // 收集工作经历
  document.querySelectorAll('.exp-card').forEach(card => {
    const exp = {
      startDate: card.querySelector('.exp-startDate').value,
      endDate: card.querySelector('.exp-endDate').value,
      company: card.querySelector('.exp-company').value.trim(),
      position: card.querySelector('.exp-position').value.trim(),
      content: card.querySelector('.exp-content').value.trim()
    };
    // 只保存有内容的工作经历
    if (exp.company || exp.position || exp.content) {
      resumeData.experience.push(exp);
    }
  });
  
  // 保存到存储
  chrome.storage.sync.set({ resumeData: resumeData }, function() {
    if (chrome.runtime.lastError) {
      showStatus('保存失败: ' + chrome.runtime.lastError.message, 'error');
    } else {
      showStatus(`已保存！学历${resumeData.education.length}条，工作经历${resumeData.experience.length}条`, 'success');
    }
  });
}

// 清空
function clearResume() {
  document.getElementById('name').value = '';
  document.getElementById('phone').value = '';
  document.getElementById('email').value = '';
  document.getElementById('intro').value = '';
  document.getElementById('skills').value = '';
  
  document.getElementById('educationList').innerHTML = '';
  document.getElementById('experienceList').innerHTML = '';
  
  addEducation();
  addExperience();
  
  showStatus('已清空', 'info');
}

// 显示状态
function showStatus(message, type) {
  const statusEl = document.getElementById('status');
  statusEl.textContent = message;
  statusEl.className = 'status ' + type;
  
  setTimeout(function() {
    statusEl.className = 'status';
  }, 3000);
}
