const PLAUD_BASE_URL = 'https://api.plaud.ai';

interface PlaudFile {
  id: string;
  filename: string;
  fullname: string;
  duration: number;
  start_time: string;
  end_time: string;
  is_trash: boolean;
}

interface ContentItem {
  data_type: string;
  data_content: string;
  data_title: string;
}

interface PlaudFileDetail extends PlaudFile {
  pre_download_content_list?: ContentItem[];
  transcript?: string;
  summary?: string;
}

async function login(email: string, password: string): Promise<string> {
  const res = await fetch(`${PLAUD_BASE_URL}/auth/access-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username: email, password }).toString(),
  });
  if (!res.ok) throw new Error(`Plaud login failed: ${res.status}`);
  const data = await res.json();
  if (data.status !== 0) throw new Error(`Plaud login error: ${JSON.stringify(data)}`);
  return data.access_token;
}

async function fetchFiles(token: string, page = 1, pageSize = 100): Promise<PlaudFile[]> {
  const url = new URL(`${PLAUD_BASE_URL}/file/simple/web`);
  url.searchParams.set('page', String(page));
  url.searchParams.set('page_size', String(pageSize));

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Failed to list files: ${res.status}`);
  const data = await res.json();
  return (data.data_file_list ?? data.data ?? []).filter((f: PlaudFile) => !f.is_trash);
}

async function fetchFileDetail(token: string, fileId: string): Promise<PlaudFileDetail> {
  const res = await fetch(`${PLAUD_BASE_URL}/file/detail/${fileId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Failed to get file ${fileId}: ${res.status}`);
  const data = await res.json();
  return data.data ?? data;
}

export interface RecordingContent {
  id: string;
  name: string;
  startTime: string;
  durationMinutes: number;
  content: string;
}

export async function getRecentRecordingsWithContent(hoursBack = 12): Promise<RecordingContent[]> {
  const email = process.env.PLAUD_EMAIL;
  const password = process.env.PLAUD_PASSWORD;
  if (!email || !password) throw new Error('PLAUD_EMAIL and PLAUD_PASSWORD env vars are required');

  const token = await login(email, password);
  const cutoff = new Date(Date.now() - hoursBack * 60 * 60 * 1000);

  const recentFiles: PlaudFile[] = [];
  let page = 1;

  while (true) {
    const files = await fetchFiles(token, page, 100);
    if (files.length === 0) break;

    for (const file of files) {
      if (new Date(file.start_time) >= cutoff) {
        recentFiles.push(file);
      }
    }

    const oldestOnPage = new Date(files[files.length - 1].start_time);
    if (oldestOnPage < cutoff || files.length < 100) break;
    page++;
  }

  if (recentFiles.length === 0) return [];

  const details = await Promise.all(recentFiles.map(f => fetchFileDetail(token, f.id)));

  return details.map((detail, i) => {
    const file = recentFiles[i];

    const summaryItem = detail.pre_download_content_list?.find(
      c => c.data_type === 'auto_sum_note'
    );
    const transcriptItem = detail.pre_download_content_list?.find(
      c => c.data_type === 'transcript' || c.data_type === 'trans'
    );

    const content =
      summaryItem?.data_content ??
      detail.summary ??
      transcriptItem?.data_content ??
      detail.transcript ??
      'No content available';

    return {
      id: file.id,
      name: file.fullname || file.filename,
      startTime: file.start_time,
      durationMinutes: Math.round(file.duration / 60000),
      content,
    };
  });
}
