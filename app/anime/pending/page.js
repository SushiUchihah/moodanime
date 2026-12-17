import Icon from '@/components/Icon'
export default function Page() {
  return (
    <div style={{textAlign: 'center', marginTop: 80}}>
      <h1><Icon name="clock" size={32} spaced />Submitted for review</h1>
      <p style={{color: '#ffd700', marginTop: 16}}>Your anime is waiting for admin approval.</p>
      <a href="/anime" style={{color: '#ff2d2d', marginTop: 24, display: 'block'}}><Icon name="arrow-left" size={14} spaced />Back to Browse</a>
    </div>
  );
}