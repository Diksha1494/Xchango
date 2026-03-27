'use client';

import React, { useState } from 'react';
import { CheckCircle2, Copy, ExternalLink, Video } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';

export default function LiveSessionModal({ open, onClose }) {
  const [activeTab, setActiveTab] = useState('start');
  const [meetingLink, setMeetingLink] = useState('https://meet.google.com/new');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(meetingLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch (error) {
      setCopied(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Live Session"
      footer={(
        <Button variant="secondary" className="w-full" onClick={onClose}>
          Close
        </Button>
      )}
    >
      <div className="mb-4 flex items-center justify-between">
        <Badge variant="danger">LIVE</Badge>
      </div>
      <div className="mb-6 flex gap-2 rounded-xl bg-gray-100 p-1 dark:bg-slate-800">
        <button
          onClick={() => setActiveTab('start')}
          className={`flex-1 rounded-lg px-4 py-2 font-medium transition-all ${activeTab === 'start' ? 'bg-white text-indigo-600 shadow dark:bg-slate-700 dark:text-indigo-300' : 'text-gray-600 dark:text-slate-300'}`}
        >
          Start Session
        </button>
        <button
          onClick={() => setActiveTab('join')}
          className={`flex-1 rounded-lg px-4 py-2 font-medium transition-all ${activeTab === 'join' ? 'bg-white text-indigo-600 shadow dark:bg-slate-700 dark:text-indigo-300' : 'text-gray-600 dark:text-slate-300'}`}
        >
          Join Session
        </button>
      </div>

      {activeTab === 'start' ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed">Start a Google Meet and share the link instantly.</p>
          <Input
            label="Meeting Link"
            value={meetingLink}
            onChange={(e) => setMeetingLink(e.target.value)}
            placeholder="https://meet.google.com/..."
          />
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={handleCopy}>
              <Copy className="mr-2 h-4 w-4" /> {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button asChild>
              <a href={meetingLink} target="_blank" rel="noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" /> Join
              </a>
            </Button>
          </div>
          <Button className="w-full" asChild>
            <a href="https://meet.google.com/new" target="_blank" rel="noreferrer">
              <Video className="mr-2 h-4 w-4" /> Start in Google Meet
            </a>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <Input
            label="Meeting Link"
            value={meetingLink}
            onChange={(e) => setMeetingLink(e.target.value)}
            placeholder="Paste invite link"
          />
          <Button className="w-full" asChild>
            <a href={meetingLink} target="_blank" rel="noreferrer">
              <CheckCircle2 className="mr-2 h-4 w-4" /> Join Session
            </a>
          </Button>
        </div>
      )}
    </Modal>
  );
}
