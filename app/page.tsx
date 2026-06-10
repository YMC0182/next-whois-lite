'use client';
import { useState } from 'react';

const Tag = ({ 
    children, 
    className = "border-neutral-300 dark:border-neutral-600 bg-neutral-50 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400" 
}: { 
    children: React.ReactNode; 
    className?: string; 
}) => (
    <span className={`px-2 py-0.5 text-[10px] border border-dashed rounded-xl font-mono capitalize ${className}`}>
        {children}
    </span>
);

const Divider = () => <hr className="border-t border-dashed border-neutral-200 dark:border-neutral-800 my-6" />;

const Section = ({ title, rightAction, children }: { title: string; rightAction?: React.ReactNode; children: React.ReactNode }) => (
    <div>
        <div className="flex justify-between items-center mb-2">
            <h3 className="text-[12px] text-neutral-400 uppercase tracking-wide">{title}</h3>
            {rightAction}
        </div>
        <div className="flex flex-col gap-1 text-sm font-mono">
            {children}
        </div>
    </div>
);

export default function Home() {
    const [domain, setDomain] = useState('');
    const [searchedDomain, setSearchedDomain] = useState('');
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showRaw, setShowRaw] = useState(false);

    const toLocal = (utcString: string) => {
        if (!utcString || utcString === '-') return '-';
        const d = new Date(utcString);
        return isNaN(d.getTime()) ? '-' : d.toLocaleString('en-CA', { hour12: false });
    };

    const handleSearch = async () => {
      const targetDomain = domain.trim().toLowerCase();
            if (!targetDomain || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/i.test(targetDomain)) {
            return setError('请输入正确的域名格式（如 example.com）');
        }

        setLoading(true); setError(''); setResult(null); setShowRaw(false);

        try {
            const res = await fetch(`/api/whois?domain=${encodeURIComponent(targetDomain)}`);
            const json = await res.json();
            if (json.error) setError(json.error);
            else { setResult(json); setSearchedDomain(targetDomain); }
        } catch {
            setError('网络请求失败，请稍后再试。');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        await handleSearch();
    };

    return (
        <main className="p-6">
            <div className="max-w-xl mx-auto flex flex-col items-center">
                <h1 className="text-xl font-bold mb-6 tracking-tight uppercase">whois 查询</h1>
                <form
                    onSubmit={handleSubmit}
                    className="w-full border border-dashed border-neutral-300 dark:border-neutral-700 rounded-2xl p-1 flex items-center dark:bg-neutral-900 mb-6 focus-within:border-neutral-500 transition-colors"
                >
                    <input
                        type="text"
                        placeholder="请输入域名"
                        className="flex-1 bg-transparent border-0 outline-none px-3 py-2 placeholder:text-neutral-400 text-sm w-full"
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        spellCheck="false"
                        autoCapitalize="none"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="cursor-pointer bg-neutral-900 dark:bg-neutral-200 text-white dark:text-black px-6 py-2.5 rounded-xl text-xs font-medium hover:bg-neutral-700 dark:hover:bg-neutral-300 disabled:opacity-50 transition-colors whitespace-nowrap"
                    >
                        {loading ? '查询中' : '查询'}
                    </button>
                </form>

                {error && <div className="w-full mb-6 p-3 border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 text-xs text-center rounded-xl bg-white dark:bg-neutral-900">{error}</div>}

                {result?.parsed && (
                    <div className="w-full flex flex-col gap-4">
                        <div className="border border-dashed border-neutral-300 dark:border-neutral-700 rounded-2xl p-4 lg:p-5 dark:bg-neutral-900">
                        
                            <div>
                                <h2 className="text-lg font-mono font-bold tracking-tight text-neutral-800 dark:text-neutral-100 mb-2">
                                    {searchedDomain}
                                </h2>
                                <div className="flex flex-wrap gap-1.5">
                                    <Tag>{result.parsed.age}</Tag>
                                    {result.parsed.isNew && (
                                        <Tag className="border-green-400 dark:border-green-600 bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400 font-medium">新注册</Tag>
                                    )}
                                    {result.parsed.isExpiringSoon && (
                                        <Tag className="border-red-400 dark:border-red-600 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-medium">即将过期</Tag>
                                    )}
                                </div>
                            </div>

                            <Divider />

                            <Section title="注册局状态">
                                <div className="flex flex-wrap gap-1.5">
                                    {result.parsed.status.length > 0 ? (
                                        result.parsed.status.map((st: string, i: number) => <Tag key={i}>{st}</Tag>)
                                    ) : <span className="text-neutral-400">-</span>}
                                </div>
                            </Section>

                            <Divider />

                            <Section title="时间戳">
                                <p>注册时间：{toLocal(result.parsed.dates.registration)}</p>
                                <p>到期时间：{toLocal(result.parsed.dates.expiration)}</p>
                                <p>更新时间：{toLocal(result.parsed.dates.updated)}</p>
                            </Section>

                            <Divider />

                            <Section title="注册商">
                                {result.parsed.registrar.url !== '-' ? (
                                <a href={result.parsed.registrar.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-neutral-500 w-fit">
                                    {result.parsed.registrar.name}
                                </a>
                                ) : (
                                <p>{result.parsed.registrar.name}</p>
                                )}
                            </Section>

                            <Divider />

                            <Section title="DNS">
                                {result.parsed.nameservers.length > 0 ? (
                                result.parsed.nameservers.map((ns: string, i: number) => <p key={i}>{ns}</p>)
                                ) : <p className="text-neutral-400">-</p>}
                            </Section>

                            <Divider />

                            <Section title="DNSSEC 状态">
                                <p>{result.parsed.dnssec}</p>
                            </Section>

                        </div>

                        <div className="border border-dashed border-neutral-300 dark:border-neutral-700 rounded-2xl overflow-hidden bg-white dark:bg-neutral-900 text-xs sm:text-sm">
                            <button 
                                onClick={() => setShowRaw(!showRaw)}
                                className="cursor-pointer w-full text-left p-4 text-[12px] font-medium text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors rounded-xl flex justify-between items-center"
                            >
                                <span>查看原始 JSON 数据</span>
                                <span>{showRaw ? '-' : '+'}</span>
                            </button>
                            {showRaw && (
                                <div className="p-4 border-t border-dashed border-neutral-200 dark:border-neutral-800 overflow-auto max-h-[520px]">
                                <pre className="text-[12px] font-mono text-neutral-500 dark:text-neutral-400">
                                    {JSON.stringify(result.raw, null, 2)}
                                </pre>
                                </div>
                            )}
                        </div>

                    </div>
                )}
            </div>
        </main>
    );
}
