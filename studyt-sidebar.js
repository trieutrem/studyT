(() => {
  'use strict';
  const key = 'studyt.desktop-sidebar-collapsed';
  const body = document.body;
  const nav = document.getElementById('homeTabs');
  const landing = document.getElementById('landingView');
  if (!nav || !landing) return;

  const small = matchMedia('(max-width: 700px)');
  const header = document.createElement('div');
  header.className = 'study-sidebar-header';
  const brand = nav.querySelector('.stux-brand');
  nav.prepend(header);
  if (brand) header.append(brand);
  const settingsHeading=nav.querySelector('.study-settings-heading');
  if(settingsHeading)header.append(settingsHeading);

  const toggle = document.createElement('button');
  toggle.id = 'study-sidebar-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-controls', nav.id);
  toggle.innerHTML = window.StudyTUI.icon('menu');
  const backdrop = document.createElement('div');
  backdrop.className = 'study-sidebar-backdrop';
  backdrop.hidden = true;
  landing.append(backdrop);

  let collapsed = false;
  let drawerOpen = false;
  try { collapsed = localStorage.getItem(key) === '1'; } catch {}

  function updateLabel() {
    const expanded = small.matches ? drawerOpen : !collapsed;
    const label = window.StudyTLanguage.t(expanded?'Thu gọn thanh điều hướng':'Mở thanh điều hướng');
    toggle.setAttribute('aria-expanded',String(expanded));
    toggle.setAttribute('aria-label',label);
    toggle.title=label;
  }

  function update() {
    body.classList.toggle('st-sidebar-collapsed', !small.matches && collapsed);
    body.classList.toggle('st-sidebar-drawer-open', small.matches && drawerOpen);
    backdrop.hidden = !small.matches || !drawerOpen;
    const mount = small.matches || collapsed ? (small.matches ? landing : document.body) : header;
    if(toggle.parentElement!==mount){
      if(mount!==header)mount.prepend(toggle);
      else header.prepend(toggle);
    }
    updateLabel();
  }

  function dismiss(returnFocus=false) {
    if(!drawerOpen)return;
    drawerOpen=false;
    update();
    if(returnFocus)toggle.focus({preventScroll:true});
  }

  toggle.onclick = () => {
    if(small.matches) drawerOpen=!drawerOpen;
    else {
      collapsed=!collapsed;
      try { localStorage.setItem(key, collapsed?'1':'0'); } catch {}
    }
    update();
    toggle.focus({preventScroll:true});
  };
  backdrop.onclick = () => dismiss(true);
  nav.addEventListener('click',event=>{
    if(event.target.closest('[data-p]:not([data-p="tk"]),[data-m],[data-stux-action="home"]'))dismiss();
  },true);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && drawerOpen && !event.defaultPrevented)dismiss(true);
  });
  small.addEventListener('change',()=>{
    drawerOpen=false;
    update();
  });
  new MutationObserver(updateLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  update();
})();
