/* Lyamii Royal: reveal sections and draw the journey emblems */
(function(){
  var root=document.querySelector('.rl');if(!root)return;
  document.documentElement.classList.add('rl-js');
  root.querySelectorAll('.rl-em *').forEach(function(el){
    try{var l=el.getTotalLength?Math.ceil(el.getTotalLength()):0;if(l)el.style.setProperty('--len',l)}catch(e){}
  });
  var items=root.querySelectorAll('[data-rv]');
  if(!('IntersectionObserver' in window)){items.forEach(function(el){el.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px',threshold:.15});
  items.forEach(function(el){io.observe(el)});
})();
