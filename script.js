/* Freeway stories. EDIT these to be your own. */
var stories = [
  {t:"She's rehearsing the first thing she'll say to her sister, who she hasn't seen in two years.", s:"Heading south, running a little late"},
  {t:"He drives this road at 5 a.m. every day so the bakery smells like bread by the time the doors open.", s:"Heading north, coffee in the cupholder"},
  {t:"A family is arguing happily about which gas station has the best snacks.", s:"Heading east, four kids in the back"},
  {t:"She just got the job offer and hasn't told anyone yet. She's saying it out loud, alone, to hear how it sounds.", s:"Heading west, windows down"},
  {t:"He's moving to a new city. Everything he owns is in the trunk, and the radio is the only thing he's sure about.", s:"Heading nowhere in particular yet"},
  {t:"Two friends on a road trip, and one of them is about to suggest turning around to see the thing they passed.", s:"Heading somewhere unplanned"}
];
var n = 0, story = document.getElementById('story'), cars = document.querySelectorAll('.car');
function showStory(car){
  if (car.getAttribute('aria-pressed') === 'true') return;   /* already showing this car's story */
  cars.forEach(function(c){c.setAttribute('aria-pressed','false')});
  car.setAttribute('aria-pressed','true');
  var s = stories[n % stories.length]; n++;
  story.innerHTML = '<p></p><small></small>';
  story.querySelector('p').textContent = s.t;
  story.querySelector('small').textContent = s.s;
}
cars.forEach(function(car){
  car.addEventListener('mouseenter', function(){ showStory(car); });  /* hover */
  car.addEventListener('focus', function(){ showStory(car); });        /* keyboard */
  car.addEventListener('click', function(){ showStory(car); });        /* tap on phones */
});

/* Work filters */
var fbtns = document.querySelectorAll('.filters button'), cards = document.querySelectorAll('.card');
fbtns.forEach(function(b){
  b.addEventListener('click', function(){
    fbtns.forEach(function(x){x.setAttribute('aria-pressed','false')});
    b.setAttribute('aria-pressed','true');
    var f = b.getAttribute('data-f');
    cards.forEach(function(c){ c.hidden = !(f === 'all' || c.getAttribute('data-cat') === f); });
  });
});

/* Copy email */
var copyBtn = document.getElementById('copy');
copyBtn.addEventListener('click', function(){
  var addr = document.getElementById('email').textContent;
  var done = function(){ copyBtn.textContent = 'Copied'; setTimeout(function(){copyBtn.textContent='Copy'}, 1800); };
  if (navigator.clipboard) { navigator.clipboard.writeText(addr).then(done); } else { done(); }
});

/* Traffic: hovering (or focusing) a car stops it. Cars behind it queue up and stop at a safe gap,
   cars in front of it keep driving until they leave the screen, then circle back and join the queue.
   Cars never pass each other. */
(function(){
  var road = document.getElementById('road');
  if (!road || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var GAP = 20, START = -130, lanes = {};
  var all = [].slice.call(road.querySelectorAll('.car'));
  all.forEach(function(car){
    var dur = parseFloat(car.style.animationDuration) || 16;
    var delay = Math.abs(parseFloat(car.style.animationDelay)) || 0;
    car._dur = dur;
    car._x = START + ((delay / dur) % 1) * (road.clientWidth + 170);
    car._hold = false;
    car.style.animation = 'none';          /* script drives the movement from here */
    var lane = car.classList.contains('lane2') ? 'b' : 'a';
    (lanes[lane] = lanes[lane] || []).push(car);
    function hold(){ car._hold = true; }
    function free(){ car._hold = false; }
    car.addEventListener('mouseenter', hold);
    car.addEventListener('mouseleave', free);
    car.addEventListener('focus', hold);
    car.addEventListener('blur', free);
  });
  var last = null;
  function frame(t){
    var dt = last === null ? 0 : Math.min((t - last) / 1000, 0.1);
    last = t;
    var W = road.clientWidth;
    Object.keys(lanes).forEach(function(k){
      var cars = lanes[k].slice().sort(function(a, b){ return b._x - a._x; });   /* front car first */
      var ahead = null;
      cars.forEach(function(car){
        var step = (W + 170) / car._dur * dt;
        var w = car.offsetWidth;
        var move = !car._hold;
        if (move && ahead && !ahead._moving) {          /* car in front is stopped: close up, then wait */
          var room = ahead._x - (car._x + w) - GAP;
          if (room < step) { move = false; if (room > 0) car._x += room; }
        }
        if (move) car._x += step;
        car._moving = move;
        ahead = car;
      });
      cars.forEach(function(car){
        if (car._x > W + 40) {                           /* left the screen: re-enter behind everyone else */
          var back = START;
          cars.forEach(function(o){ if (o !== car) back = Math.min(back, o._x - car.offsetWidth - GAP); });
          car._x = Math.min(START, back);
        }
        car.style.transform = 'translateX(' + (car._x - START) + 'px)';
      });
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* Scroll reveal: sections ease in as they come into view */
(function(){
  var els = document.querySelectorAll('.hero-lower,.creds,.freeway-top,.road,.quote-band .q,#work .wrap > h2,#work .wrap > p,#work .filters,.card,.about > *,#resume .row,.contact-row');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold:.12, rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(el){ el.classList.add('reveal'); io.observe(el); });
})();
