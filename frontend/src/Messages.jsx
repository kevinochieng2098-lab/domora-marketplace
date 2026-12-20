import { useEffect, useMemo, useState } from 'react'
import './App.css'

export default function MessagesWorkspace({ token, account, apiUrl, initialListing, onAuth }) {
  const [messages, setMessages] = useState([])
  const [activeListing, setActiveListing] = useState(initialListing)
  const [messageError, setMessageError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (!token) return undefined
    let active = true
    fetch(`${apiUrl}/messages${activeListing?.id ? `?listing_id=${activeListing.id}` : ''}`, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.message || 'Could not load messages.')
        if (active) setMessages((result.data || []).slice().reverse())
      })
      .catch((error) => {
        console.error('Could not load conversations.', error)
        if (active) setMessageError(error.message)
      })
    return () => { active = false }
  }, [activeListing?.id, apiUrl, token])

  const threads = useMemo(() => {
    const groups = new Map()
    for (const message of messages) {
      if (!groups.has(message.listing_id)) groups.set(message.listing_id, [])
      groups.get(message.listing_id).push(message)
    }
    return [...groups.entries()].map(([listingId, threadMessages]) => ({
      listing: {
        id: listingId,
        title: threadMessages.at(-1)?.listing?.title || threadMessages.at(-1)?.title || 'Marketplace listing',
        seller_id: threadMessages[0]?.recipient_id,
      },
      messages: threadMessages,
    }))
  }, [messages])

  const activeThread = threads.find((thread) => thread.listing.id === activeListing?.id)
  const submitMessage = async (event) => {
    event.preventDefault()
    if (!activeListing?.id || !account?.id) return
    const form = event.currentTarget
    const body = new FormData(form).get('body')
    const participants = [...new Set((activeThread?.messages || []).flatMap((message) => [message.sender_id, message.recipient_id]))]
    const sellerId = Number(activeListing.seller_id || activeThread?.listing.seller_id)
    const recipientId = Number(account.id) === sellerId
      ? participants.find((id) => Number(id) !== Number(account.id))
      : sellerId
    if (!recipientId) {
      setMessageError('Could not identify the other participant in this conversation.')
      return
    }

    setSending(true)
    setMessageError('')
    try {
      const response = await fetch(`${apiUrl}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ listing_id: activeListing.id, recipient_id: recipientId, body }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Message could not be sent.')
      setMessages((items) => [...items, result.data])
      form.reset()
    } catch (error) {
      setMessageError(error.message)
    } finally {
      setSending(false)
    }
  }

  if (!token) return <section className="page-wrap workspace"><div className="section-heading"><div><span className="kicker">TALK TO SELLERS</span><h2>Messages</h2></div></div><div className="empty-state">Sign in to contact sellers and read your marketplace messages.<br /><button className="button-primary" onClick={onAuth}>Sign in to messages</button></div></section>

  return <section className="page-wrap workspace"><div className="section-heading"><div><span className="kicker">TALK TO SELLERS</span><h2>Messages</h2></div></div><div className="messages-layout"><aside className="conversation-list"><h3>Your conversations</h3>{threads.length ? threads.map((thread) => <button className={thread.listing.id === activeListing?.id ? 'conversation-active' : ''} key={thread.listing.id} onClick={() => setActiveListing(thread.listing)}><strong>{thread.listing.title}</strong><small>{thread.messages.at(-1)?.body}</small></button>) : <p>No conversations yet. Open a classified listing to contact the seller.</p>}</aside><div className="message-panel">{activeListing ? <><div className="message-title"><strong>{activeListing.title}</strong><small>Messages stay linked to this listing</small></div><div className="message-history">{(activeThread?.messages || []).map((message) => <div className={`message-bubble ${Number(message.sender_id) === Number(account?.id) ? 'message-own' : ''}`} key={message.id}><p>{message.body}</p><small>{message.sender?.name || 'Marketplace member'}</small></div>)}</div><form className="message-compose" onSubmit={submitMessage}><textarea name="body" maxLength="4000" rows="2" placeholder="Write a message..." required /><button className="button-primary" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button></form></> : <div className="empty-state">Choose a conversation, or open a local listing to message its seller.</div>}{messageError && <p className="form-error" role="alert">{messageError}</p>}</div></div></section>
}
