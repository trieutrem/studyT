(() => {
  const nav = document.getElementById('homeTabs');
  const landing = document.getElementById('landingView');
  if (!nav || !landing) return;
  const admin = document.body.dataset.studytEnrollment === 'admin';
  const pageKey = admin ? 'mail-replies' : 'mailbox';
  const pageTitle = admin ? 'Giải đáp thư' : 'Hộp thư';
  const page = add('section', 'home-pane study-mail', null, landing);
  page.dataset.pane = pageKey;
  const heading = add('header', 'study-mail-heading', null, page);
  add('h2', null, pageTitle, heading);
  const compose = admin ? null : button('Tạo thư', openCompose, heading, 'primary');
  const notice = add('p', 'study-mail-status', '', page);
  notice.setAttribute('role','status');
  const list = add('div', 'study-mail-list', null, page);
  const pager = add('div', 'study-mail-actions', null, page);
  const dialog = add('dialog', 'study-mail-dialog', null, document.body);
  const formatter = new Intl.DateTimeFormat('vi-VN', { dateStyle:'short', timeStyle:'short', timeZone:'Asia/Ho_Chi_Minh' });
  const date = value => formatter.format(new Date(value));
  const currentUser = () => typeof me !== 'undefined' ? me?.id : null;
  let offset = 0, owner, listRequest = 0, dialogRequest = 0;

  function add(tag, cls, label, parent) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (label !== null) node.textContent = label;
    parent?.append(node);
    return node;
  }
  function button(label, action, parent, cls = 'ghost') {
    const node = add('button',cls,label,parent);
    node.type = 'button';
    node.onclick = action;
    return node;
  }
  async function rpc(action, args) {
    const {data,error} = await sb.rpc('studyt_' + action,args);
    if (error) throw error;
    return data;
  }
  const message = error => error.code === 'PGRST202'
    ? 'Hộp thư chưa được cài đặt trên Supabase.'
    : error.message || 'Không thể hoàn tất thao tác.';

  function menuItem(key, label, icon, items) {
    const item = add('button',null,null,items);
    item.type = 'button';
    item.dataset.p = key;
    add('span','ic',icon,item).setAttribute('aria-hidden','true');
    add('span',null,label,item);
    return item;
  }
  const other = add('div','study-other',null);
  const toggle = button('',null,other,'study-other-toggle');
  const otherIcon = add('img','ic study-other-icon',null,toggle);
  otherIcon.src = './course-registration/icons-3d/LayoutGrid.png';
  otherIcon.alt = '';
  add('span','study-other-label','Khác',toggle);
  add('span','study-other-chevron','',toggle).setAttribute('aria-hidden','true');
  toggle.setAttribute('aria-label','Khác');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-controls','study-other-items');
  const items = add('div','study-other-items',null,other);
  items.id = 'study-other-items';
  items.hidden = true;
  const setOtherExpanded = expanded => {
    items.hidden = !expanded;
    other.classList.toggle('is-expanded', expanded);
    toggle.setAttribute('aria-expanded', String(expanded));
  };
  const compactNav = window.matchMedia('(max-width: 700px)');
  const learning = nav.querySelector('button[data-p="tk"], .study-admin-learning-toggle');
  const collapseLearning = () => {
    if (admin) {
      const group = nav.querySelector('.study-admin-learning-items');
      if (group) group.hidden = true;
    } else {
      nav.classList.remove('nv-open');
      nav.classList.add('nv-fold');
      learning?.classList.remove('nv-x');
    }
    learning?.setAttribute('aria-expanded','false');
  };
  toggle.onclick = () => {
    const expanded = items.hidden;
    if (expanded && compactNav.matches) collapseLearning();
    setOtherExpanded(expanded);
  };
  if (learning) {
    new MutationObserver(() => {
      if (compactNav.matches && learning.getAttribute('aria-expanded') === 'true') {
        setOtherExpanded(false);
      }
    }).observe(learning,{attributes:true,attributeFilter:['aria-expanded']});
  }
  document.addEventListener('click', event => {
    if (!compactNav.matches || event.target.closest('.study-other-toggle, .study-admin-learning-toggle, button[data-p="tk"]')) return;
    if (!items.hidden) setOtherExpanded(false);
    if (learning?.getAttribute('aria-expanded') === 'true') collapseLearning();
  });
  if (admin) {
    const review = add('section','home-pane study-mail',null,landing);
    review.dataset.pane = 'practice-inbox';
    add('div',null,null,review).id = 'rpBox';
    menuItem('practice-inbox','Tiếp thu bài ôn','📚',items).addEventListener('click',() => window.qmRep?.mount());
  }
  const feedback = add('section','home-pane study-mail',null,landing);
  feedback.dataset.pane = 'feedback-inbox';
  add('div',null,null,feedback).id = 'syFeedbackBox';
  menuItem('feedback-inbox',admin ? 'Báo cáo lỗi và góp ý' : 'Báo cáo & Góp ý','💬',items)
    .addEventListener('click',() => setTimeout(() => window.qmSys?.mountFeedback(),0));
  menuItem(pageKey,pageTitle,'✉️',items);
  const anchorSelector = admin ? '#ffAdminNav' : '[data-p="registration"]';
  const anchor = nav.querySelector(anchorSelector);
  if (anchor) anchor.after(other);
  else {
    nav.append(other);
    const observer = new MutationObserver(() => {
      const anchor = nav.querySelector(anchorSelector);
      if (anchor) {
        observer.disconnect();
        anchor.after(other);
      }
    });
    observer.observe(nav,{childList:true});
  }

  async function load() {
    const request = ++listRequest;
    const user = currentUser();
    list.replaceChildren();
    pager.replaceChildren();
    if (!user) { notice.textContent = 'Hãy đăng nhập để xem hộp thư.'; return; }
    notice.textContent = 'Đang tải thư…';
    try {
      const rows = await rpc('list_letters',{p_offset:offset});
      if (request !== listRequest || user !== currentUser()) return;
      notice.textContent = rows.length ? '' : admin ? 'Chưa có thư từ học viên.' : 'Bạn chưa gửi thư nào.';
      for (const row of rows.slice(0,20)) {
        const card = add('article','study-mail-card',null,list);
        const top = add('div','study-mail-heading',null,card);
        add('strong',null,row.subject,top);
        add('span','study-mail-badge',row.answered?'Đã trả lời':'Chờ phản hồi',top);
        add('p',null,[admin?row.full_name:'',date(row.created_at),row.attachment_name?'Có tệp đính kèm':''].filter(Boolean).join(' · '),card);
        button('Xem thư',() => read(row.id),card);
      }
      if (offset) button('Trang trước',() => { offset -= 20; load(); },pager);
      if (rows.length > 20) button('Trang tiếp',() => { offset += 20; load(); },pager);
    } catch (error) {
      if (request === listRequest && user === currentUser()) notice.textContent = message(error);
    }
  }
  function openDialog(title) {
    dialog.replaceChildren();
    dialog.setAttribute('aria-label',title);
    const header = add('header','study-mail-heading',null,dialog);
    add('h2',null,title,header);
    const close = button('×',() => dialog.close(),header);
    close.setAttribute('aria-label','Đóng');
    if (!dialog.open) dialog.showModal();
    return add('div',null,null,dialog);
  }
  function field(form,label,name,opts={}) {
    const wrap = add('label',null,label,form);
    const input = add(opts.tag || 'input',null,null,wrap);
    input.name = name;
    if (opts.type) input.type = opts.type;
    if (opts.max) input.maxLength = opts.max;
    if (opts.min) input.minLength = opts.min;
    input.required = !opts.optional;
    input.readOnly = Boolean(opts.readonly);
    input.value = opts.value || '';
    return input;
  }
  function toBase64(file) {
    return new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.onerror = () => reject(Error('Không đọc được tệp đính kèm.'));
      reader.readAsDataURL(file);
    });
  }
  async function openCompose() {
    const user = currentUser();
    if (!user) {notice.textContent='Hãy đăng nhập để tạo thư.';return;}
    const request = ++dialogRequest;
    const area = openDialog('Tạo thư');
    const status = add('p','study-mail-status','Đang lấy thông tin tài khoản…',area);
    status.setAttribute('role','status');
    try {
      const {data,error} = await sb.auth.getUser();
      if (error) throw error;
      if (!dialog.open || request !== dialogRequest || user !== currentUser()) return;
      const account = data.user;
      const name = me.name || account?.user_metadata?.full_name;
      if (!name || !account?.email) throw Error('Tài khoản cần có họ tên và email trước khi gửi thư.');
      status.textContent = '';
      add('p',null,'Thông tin liên hệ và tệp đính kèm chỉ hiển thị với bạn và quản trị viên.',area);
      const form = add('form','study-mail-form',null,area);
      const grid = add('div','study-mail-fields',null,form);
      field(grid,'Họ và tên','fullName',{readonly:true,value:name});
      field(grid,'Email','email',{type:'email',readonly:true,value:account.email});
      field(grid,'MSSV','studentCode',{max:32});
      field(grid,'Số điện thoại','phone',{type:'tel',min:8,max:32});
      field(grid,'Khoa','faculty',{max:120});
      field(form,'Tiêu đề','subject',{max:150});
      field(form,'Nội dung','body',{tag:'textarea',max:10000});
      const attachment = field(form,'Tệp đính kèm (tùy chọn, tối đa 5 MB)','attachment',{type:'file',optional:true});
      const send = add('button','primary','Gửi thư',form);
      send.type = 'submit';
      form.onsubmit = async event => {
        event.preventDefault();
        if (send.disabled || user !== currentUser()) return;
        send.disabled = true;
        try {
          const values = new FormData(form);
          const letter = {};
          for (const key of ['studentCode','phone','faculty','subject','body']) {
            letter[key] = String(values.get(key) || '').trim();
            if (!letter[key]) throw Error('Hãy điền đầy đủ nội dung thư.');
          }
          const file = attachment.files[0];
          if (file) {
            if (!file.size || file.size > 5*1024*1024) throw Error('Tệp phải có nội dung và không quá 5 MB.');
            letter.filename = file.name;
            letter.attachment = await toBase64(file);
          }
          if (user !== currentUser()) throw Error('Tài khoản đã thay đổi.');
          await rpc('send_letter',{p_letter:letter});
          if (request !== dialogRequest || user !== currentUser()) return;
          dialog.close();
          offset = 0;
          await load();
          notice.textContent = 'Đã gửi thư cho quản trị viên.';
        } catch (error) { status.textContent = message(error); }
        finally {send.disabled = false;}
      };
    } catch (error) { status.textContent = message(error); }
  }
  async function read(id) {
    const user = currentUser();
    const request = ++dialogRequest;
    const area = openDialog('Chi tiết thư');
    const status = add('p','study-mail-status','Đang tải thư…',area);
    status.setAttribute('role','status');
    try {
      const letter = await rpc('read_letter',{p_id:id});
      if (!dialog.open || request !== dialogRequest || user !== currentUser()) return;
      status.textContent = '';
      add('h3',null,letter.subject,area);
      add('p',null,[letter.full_name,letter.student_code,letter.faculty].filter(Boolean).join(' · '),area);
      add('p',null,[letter.email,letter.phone,date(letter.created_at)].join(' · '),area);
      add('p','study-mail-text',letter.body,area);
      if (letter.attachment_name) button('Tải tệp '+letter.attachment_name,async () => {
        try {
          const file = await rpc('read_letter',{p_id:id,p_download:true});
          if (user !== currentUser() || request !== dialogRequest) return;
          const bytes = Uint8Array.from(atob(file.data),character=>character.charCodeAt(0));
          const url = URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = file.filename.replace(/[/\\]/g,'_');
          anchor.click();
          setTimeout(() => URL.revokeObjectURL(url),1000);
        } catch(error) {status.textContent=message(error);}
      },area);
      add('h4',null,'Phản hồi của quản trị viên',area);
      if (!letter.replies.length) add('p',null,'Chưa có phản hồi.',area);
      for (const reply of letter.replies) {
        const card = add('article','study-mail-card',null,area);
        add('small',null,date(reply.created_at),card);
        add('p','study-mail-text',reply.body,card);
      }
      if (admin) {
        const form = add('form','study-mail-form',null,area);
        const reply = field(form,'Nội dung trả lời','reply',{tag:'textarea',max:10000});
        const send = add('button','primary','Gửi phản hồi',form);
        send.type = 'submit';
        form.onsubmit = async event => {
          event.preventDefault();
          if (send.disabled || user !== currentUser()) return;
          if (!reply.value.trim()) {status.textContent='Hãy nhập nội dung phản hồi.';return;}
          send.disabled = true;
          try {
            await rpc('reply_letter',{p_id:id,p_body:reply.value.trim()});
            if (user !== currentUser() || request !== dialogRequest) return;
            load();
            read(id);
          } catch(error) {status.textContent=message(error);}
          finally {send.disabled=false;}
        };
      }
    } catch (error) {status.textContent=message(error);}
  }
  new MutationObserver(() => { if (page.classList.contains('on')) load(); }).observe(page,{attributes:true,attributeFilter:['class']});
  new MutationObserver(() => {
    const user = currentUser();
    if (owner === user) return;
    owner = user;
    ++listRequest;
    ++dialogRequest;
    if (dialog.open) dialog.close();
    dialog.replaceChildren();
    list.replaceChildren();
    offset = 0;
    if (page.classList.contains('on')) load();
  }).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
