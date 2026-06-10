export interface ParsedWhoisData {
    age: string;
    isNew: boolean;
    isExpiringSoon: boolean;
    registrar: { name: string; url: string };
    dates: { registration: string; expiration: string; updated: string };
    status: string[];
    nameservers: string[];
    dnssec: string;
}

const calculateAge = (startStr: string) => {
    const start = new Date(startStr);
    const end = new Date();
    if (isNaN(start.getTime()) || start > end) return '-';
    
    let y = end.getFullYear() - start.getFullYear();
    let m = end.getMonth() - start.getMonth();
    let d = end.getDate() - start.getDate();
    
    if (d < 0) { 
        m -= 1; 
        d += new Date(end.getFullYear(), end.getMonth(), 0).getDate(); 
    }
    if (m < 0) { 
        y -= 1; 
        m += 12; 
    }

    const parts = [];
    if (y > 0) parts.push(`${y}年`);
    if (m > 0) parts.push(`${m}个月`);
    if (d > 0 || parts.length === 0) parts.push(`${d}天`);
    
    return parts.join('');
};

export function parseRdapData(data: any): ParsedWhoisData {
    const result: ParsedWhoisData = {
        age: '-',
        isNew: false,
        isExpiringSoon: false,
        registrar: { name: '-', url: '-' },
        dates: { registration: '-', expiration: '-', updated: '-' },
        status: [],
        nameservers: [],
        dnssec: 'Unsigned',
    };

    if (!data) return result;
    if (Array.isArray(data.status)) result.status = data.status;

    const now = Date.now();
    if (Array.isArray(data.events)) {
        data.events.forEach((ev: any) => {
            const time = new Date(ev.eventDate).getTime();
            if (isNaN(time)) return;
            if (ev.eventAction === 'registration') {
                result.dates.registration = ev.eventDate;
                result.age = calculateAge(ev.eventDate);
                result.isNew = (now - time) > 0 && (now - time) <= 30 * 86400000;
            } else if (ev.eventAction === 'expiration') {
                result.dates.expiration = ev.eventDate;
                result.isExpiringSoon = (time - now) > 0 && (time - now) <= 30 * 86400000;
            } else if (ev.eventAction === 'last changed') {
                result.dates.updated = ev.eventDate;
            }
        });
    }

    if (Array.isArray(data.entities)) {
        const reg = data.entities.find((e: any) => e.roles?.includes('registrar'));
        if (reg) {
            const fn = reg.vcardArray?.[1]?.find((i: any) => i[0] === 'fn');
            if (fn?.[3]) result.registrar.name = fn[3];
            if (reg.links?.[0]?.href) result.registrar.url = reg.links[0].href;
        }
    }

    if (Array.isArray(data.nameservers)) {
        result.nameservers = data.nameservers.map((ns: any) => ns.ldhName).filter(Boolean);
    }

    if (data.secureDNS) result.dnssec = data.secureDNS.delegationSigned ? 'Signed' : 'Unsigned';

    return result;
}