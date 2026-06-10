import { NextResponse } from 'next/server';
import { parseRdapData } from '@/utils/rdapParser';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain');

    if (!domain) return NextResponse.json({ error: '请输入要查询的域名' }, { status: 400 });

    const parts = domain.split('.');
    const tld = parts[parts.length - 1].toLowerCase();

    try {
        const ianaRes = await fetch('https://data.iana.org/rdap/dns.json', {
            next: { revalidate: Number(process.env.REVALIDATE_IANA ?? 86400 * 30) }
        });
        const ianaData = await ianaRes.json();

        let rdapBaseUrl = '';
        for (const service of ianaData.services) {
            if (service[0].includes(tld)) {
                rdapBaseUrl = service[1][0];
                break;
            }
        }

        if (!rdapBaseUrl) {
            return NextResponse.json({ error: `暂不支持 .${tld} 后缀` }, { status: 400 });
        }

        const realRes = await fetch(`${rdapBaseUrl}domain/${domain}`, {
            next: { revalidate: Number(process.env.REVALIDATE_RDAP ?? 0) }
        });
        
        if (realRes.status === 404) return NextResponse.json({ error: '域名未注册或不存在' }, { status: 404 });
        if (!realRes.ok) return NextResponse.json({ error: `查询失败: ${realRes.status}` }, { status: realRes.status });

        const rawData = await realRes.json();
        
        const parsedData = parseRdapData(rawData);

        return NextResponse.json({ 
        success: true, 
        parsed: parsedData,
        raw: rawData
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}