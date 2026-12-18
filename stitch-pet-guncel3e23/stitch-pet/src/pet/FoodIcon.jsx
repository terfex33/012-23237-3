const A = { viewBox: '0 0 48 48', width: '100%', height: '100%', 'aria-hidden': true };
export default function FoodIcon({ id }) {
  switch (id) {
    case 'cookie': return (<svg {...A}><circle cx="24" cy="24" r="16" fill="#d9a066" /><circle cx="18" cy="19" r="2.4" fill="#5b3a1e" /><circle cx="29" cy="22" r="2.4" fill="#5b3a1e" /><circle cx="22" cy="30" r="2.4" fill="#5b3a1e" /><circle cx="31" cy="31" r="2" fill="#5b3a1e" /></svg>);
    case 'pancake': return (<svg {...A}><ellipse cx="24" cy="34" rx="16" ry="6" fill="#e0a85c" /><ellipse cx="24" cy="28" rx="16" ry="6" fill="#f0c27a" /><ellipse cx="24" cy="22" rx="16" ry="6" fill="#e0a85c" /><ellipse cx="24" cy="16" rx="14" ry="5" fill="#f0c27a" /><path d="M16 14q8 8 16 0" fill="#8b1a2b" opacity=".85" /></svg>);
    case 'icecream': return (<svg {...A}><path d="M15 24h18L24 44z" fill="#e8b36a" /><circle cx="24" cy="17" r="10" fill="#f7c6d0" /><circle cx="17" cy="22" r="6" fill="#bfece6" /><circle cx="31" cy="22" r="6" fill="#fff4ea" /></svg>);
    default: return (<svg {...A}><path d="M6 12q18-8 36 0L24 44z" fill="#f2c14e" /><path d="M6 12q18-8 36 0l-2 4q-16-6-32 0z" fill="#d98b3a" /><circle cx="20" cy="22" r="3.2" fill="#b3283a" /><circle cx="28" cy="27" r="3.2" fill="#b3283a" /></svg>);
  }
}
