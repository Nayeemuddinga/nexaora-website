(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const menu = byId('menu');
  const nav = byId('navigation');
  const toggle = open => {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  };
  menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });

  const brief = byId('brief');
  const viewing = byId('viewing');
  const draft = byId('draft');
  const refresh = () => {
    byId('timing').hidden = viewing.value === 'Information only';
    draft.hidden = true;
    byId('response').textContent = '';
  };
  brief.hidden = false;
  brief.addEventListener('input', refresh);
  brief.addEventListener('change', refresh);
  document.querySelectorAll('[data-type], [data-tour]').forEach(link => {
    link.addEventListener('click', () => {
      if (link.dataset.type) byId('kind').value = link.dataset.type;
      if (link.hasAttribute('data-tour')) viewing.value = 'Video tour';
      refresh();
    });
  });
  refresh();

  const value = id => byId(id).value.trim();
  for (const id of ['name', 'location']) {
    const field = byId(id);
    field.addEventListener('input', () => field.setCustomValidity(''));
  }
  brief.addEventListener('submit', event => {
    event.preventDefault();
    for (const id of ['name','location']) {
      if (!value(id)) {
        byId(id).setCustomValidity('Please enter a value.');
        byId(id).reportValidity();
        return;
      }
    }
    const subject = 'Real estate enquiry | ' + value('kind') + ' | ' + value('location').replace(/[\r\n]/g, ' ');
    const lines = [
      'Hello NEXAORA,',
      '',
      'Please let me know about available properties that match my requirements.',
      '',
      'Property type: ' + value('kind'),
      'Location: ' + value('location'),
      ...(value('budget') ? ['Budget: ' + value('budget')] : []),
      'Viewing preference: ' + value('viewing'),
      ...(!byId('timing').hidden && value('time') ? ['Preferred time: ' + value('time')] : []),
      ...(value('message') ? ['', value('message')] : []),
      '',
      'Thank you,',
      value('name')
    ];
    const body = lines.join('\r\n');
    byId('output').value = body;
    byId('email').href = 'mailto:hello@nexaora.in?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    draft.hidden = false;
    byId('draft-title').focus({preventScroll:true});
    draft.scrollIntoView({block:'nearest'});
  });
  byId('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(byId('output').value);
      byId('response').textContent = 'Copied. Paste the message into an email to hello@nexaora.in.';
    } catch {
      byId('output').focus();
      byId('output').select();
      byId('response').textContent = 'Message selected. Use your device’s Copy command.';
    }
  });
})();

(() => {
  const at = id => document.getElementById(id);
  const api = '/realestate/desk/api/';
  const form = at('brief'), btn = at('send-request'), out = at('receipt');
  const val = id => at(id).value.trim();
  let requestId = null;
  fetch(api+'state',{cache:'no-store',credentials:'omit',redirect:'error'}).then(r=>r.ok?r.json():null).then(s=>{
    if(!s?.activated) return;
    at('direct').hidden=false;
    at('request-info').textContent='Tell us your preferences. Send your enquiry directly or prepare an email to review in your own app.';
  }).catch(()=>{});
  form.addEventListener('input',()=>{requestId=null;out.textContent='';btn.disabled=false});
  btn.addEventListener('click',async()=>{
    if(btn.disabled) return;
    for(const id of ['location','name','buyer-email','contact-ok']){
      const field=at(id);
      field.setCustomValidity((id==='contact-ok'?!field.checked:!val(id))?'Please complete this field before sending.':'');
      field.oninput=()=>field.setCustomValidity('');
      if(!field.reportValidity()){field.setCustomValidity('');return}
    }
    out.textContent='Submitting your enquiry…';
    btn.disabled=true;
    const id=requestId ||= crypto.randomUUID();
    const details={requestId:id,name:val('name'),email:val('buyer-email'),kind:val('kind'),location:val('location'),website:val('website'),
      viewing:val('viewing'),time:at('timing').hidden?'':val('time'),budget:val('budget'),message:val('message'),
      contact:at('contact-ok').checked,follow:at('follow-ok').checked,zone:Intl.DateTimeFormat().resolvedOptions().timeZone||''};
    try{
      const r=await fetch(api+'enquiry',{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json','X-Realty-Client':'form'},body:JSON.stringify(details)});
      if(!r.ok||!(await r.json()).received)throw Error();
      if(id!==requestId)return;
      form.reset();at('timing').hidden=true;at('draft').hidden=true;at('output').value='';at('email').href='mailto:hello@nexaora.in';
      out.textContent='Thank you. Your enquiry was submitted. A viewing is confirmed only after you hear from us.';
    }catch{
      if(id!==requestId)return;
      out.textContent='We could not confirm your request. Please use the email option below or try again later.';
      btn.disabled=false;
    }
    out.focus();
  });
})();
