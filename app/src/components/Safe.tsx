import { Component, type ReactNode } from 'react'
import { report } from '../lib/crash'
import { savedLang } from '../lib/basics'

/** One broken page must not leave a white screen: say so, offer a way on, and tell Admin. Moving to another page clears it. */
export class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  clear = () => { if (this.state.bad) this.setState({ bad: false }) }
  componentDidMount() { window.addEventListener('popstate', this.clear) }
  componentWillUnmount() { window.removeEventListener('popstate', this.clear) }
  componentDidCatch(e: Error) { if (import.meta.env.PROD) report('page: ' + e?.message, e?.stack) }
  render() {
    if (!this.state.bad) return this.props.children
    const l = savedLang(), w = l === 'en' ? ['This page did not open', 'Your bills and khata are safe.', 'Open again'] : l === 'hi' ? ['यह पेज नहीं खुला', 'आपके बिल और खाता सुरक्षित हैं।', 'फिर से खोलें'] : ['Yeh page nahi khula', 'Aapke bill aur khata surakshit hain.', 'Phir se kholein']
    return <main className="screen v2"><div className="vload" role="alert"><h2>{w[0]}</h2><p>{w[1]}</p><button className="btn primary" onClick={() => location.reload()}>{w[2]}</button></div></main>
  }
}
