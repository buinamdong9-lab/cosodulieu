// Mỗi bit biểu diễn một thuộc tính. Duyệt tập con hữu hạn (tối đa 9 thuộc tính).
const subset=(x,y)=>(x&y)===x;
const subsets=n=>{const sets=[];for(let x=n;;x=(x-1)&n){sets.push(x);if(!x)break}return sets.reverse()};
const singles=n=>subsets(n).filter(x=>x && !(x&(x-1)));
export function closure(x,f,step){
 let prev;
 do{prev=x;for(const [a,b] of f){if(subset(a,x)&&!subset(b,x)){x|=b;step?.(a,b,x)}}}while(prev!==x);
 return x;
}
function minimalCover(f,step){
 let rules=f.flatMap(([a,b])=>singles(b).map(v=>[a,v]));
 for(const rule of rules){for(const bit of singles(rule[0])){const smaller=rule[0]&~bit;if(subset(rule[1],closure(smaller,rules))){step('left',rule.slice(),smaller);rule[0]=smaller}}}
 for(let i=rules.length-1;i>=0;i--){const [a,b]=rules[i];const others=rules.filter((_,j)=>j!==i);if(subset(b,closure(a,others))){step('drop',[a,b]);rules=others}}
 return rules;
}
function chase(parts,attrBits,f){
 // a_j là ký hiệu chung của cột j; các ô còn lại mang ký hiệu riêng.
 const rows=parts.map((part,i)=>attrBits.map((bit,j)=>part&bit?j:attrBits.length*(i+1)+j));
 let changed;
 do{changed=false;for(const [a,b] of f){for(let i=0;i<rows.length;i++)for(let k=0;k<i;k++){
 if(attrBits.some((bit,j)=>(a&bit)&&rows[i][j]!==rows[k][j]))continue;
 attrBits.forEach((bit,j)=>{if(!(b&bit))return;const first=rows[i][j],second=rows[k][j];if(first===second)return;
 const lo=Math.min(first,second),hi=Math.max(first,second);for(const row of rows)if(row[j]===hi)row[j]=lo;changed=true;});
 }}}while(changed);
 return rows;
}
export function analyze({attrs,fds,start,target,parts,atomic}){
 const attr=attrs.trim().split(/[\s,]+/);if(!attr.length||attr.length>9||new Set(attr).size!==attr.length||attr.some(x=>!/^\p{L}[\p{L}\d_]*$/u.test(x)))throw Error('Nhập 1–9 tên thuộc tính khác nhau, cách nhau bằng dấu phẩy hoặc khoảng trắng.');
 const universe=(1<<attr.length)-1, bits=singles(universe);
 const fmt=x=>attr.filter((_,i)=>x&(1<<i)).join(', ')||'∅';
 function mask(s){s=s.trim();if(!s||s==='∅')return 0;
 const names=attr.every(n=>n.length===1)?Array.from(s.replace(/[\s,]/g,'')):s.split(/[\s,]+/);
 let x=0;for(const name of names){const i=attr.indexOf(name);if(i<0)throw Error('Thuộc tính ngoài R: '+name);x|=1<<i}return x}
 const f=fds.trim()?fds.trim().split(/[;\n]+/).filter(s=>s.trim()).map(row=>{const sides=row.split(/→|->/);if(sides.length!==2||!sides.every(x=>x.trim()))throw Error('Mỗi phụ thuộc viết dạng X -> Y. Dùng ∅ cho tập rỗng.');return sides.map(mask)}):[];
 const x=mask(start), y=mask(target), result=[], rule=(a,b)=>fmt(a)+' → '+fmt(b);
 const log=['Bắt đầu với {'+fmt(x)+'}.'];
 const cl=closure(x,f,(a,b,c)=>log.push('Áp dụng '+rule(a,b)+' được {'+fmt(c)+'}.'));
 log.push('Dừng khi không thêm được thuộc tính. '+(cl===universe?'X là siêu khóa.':'X chưa xác định toàn bộ R.'),'F '+(subset(y,cl)?'suy ra ':'không suy ra ')+rule(x,y)+'.');
 result.push(['Bao đóng X⁺ = {'+fmt(cl)+'}',log]);
 const all=subsets(universe), cs=all.map(s=>closure(s,f)), keys=[];
 for(const s of all)if(cs[s]===universe&&!keys.some(k=>subset(k,s)))keys.push(s);
 const prime=keys.reduce((a,b)=>a|b,0);
 result.push(['Khóa ứng viên',keys.map(k=>'K = {'+fmt(k)+'}. K⁺ = R; '+(k?'bỏ lần lượt từng thuộc tính cho bao đóng '+singles(k).map(b=>'{'+fmt(cs[k&~b])+'}').join(', ')+'.':'không có tập con thực sự.'))]);
 const steps=['Tách từng vế phải thành các thuộc tính đơn.'];
 const cover=minimalCover(f,(type,[a,b],smaller)=>steps.push(type==='drop'?'Loại '+rule(a,b)+' vì suy từ phần còn lại.':'Rút gọn '+rule(a,b)+' thành '+rule(smaller,b)+'.'));
 steps.push('Phủ thu được: '+(cover.map(p=>rule(...p)).join('; ')||'∅'));
 result.push(['Phủ tối thiểu',steps]);
 const witnesses={};for(const s of all){const more=cs[s]&~s;if(!more||cs[s]===universe)continue;
 witnesses.b??=rule(s,more);if(more&~prime){witnesses.t??=rule(s,more&~prime);if(keys.some(k=>s!==k&&subset(s,k)))witnesses.s??=rule(s,more&~prime)}}
 const nf=atomic?[ '1NF theo giả thiết các giá trị nguyên tử.',witnesses.s?'Vi phạm 2NF: '+witnesses.s+' phụ thuộc vào một phần khóa.':'Đạt 2NF: mọi thuộc tính ngoài khóa phụ thuộc đầy đủ vào từng khóa.',
 witnesses.t?'Vi phạm 3NF: '+witnesses.t+' có vế trái không là siêu khóa và vế phải chứa thuộc tính ngoài khóa.':'Đạt 3NF: từng phụ thuộc không tầm thường có định thức là siêu khóa hoặc thuộc tính đích thuộc khóa.',
 witnesses.b?'Vi phạm BCNF: '+witnesses.b+' có định thức không là siêu khóa.':'Đạt BCNF: mọi định thức của phụ thuộc không tầm thường đều là siêu khóa.']:['Cần xác nhận tính nguyên tử của các miền giá trị trước khi kết luận 1NF và các dạng chuẩn cao hơn.'];
 result.push(['Dạng chuẩn',nf]);
 const splitSteps=[];
 function split(r){for(const a of subsets(r)){const local=cs[a]&r;if(local!==r&&(local&~a)){
 const other=(r&~local)|a;splitSteps.push('Trong {'+fmt(r)+'}, dùng '+rule(a,local&~a)+' để tách thành {'+fmt(local)+'} và {'+fmt(other)+'}.');return [...split(local),...split(other)]}}
 return [r]}
 const generated=split(universe);splitSteps.push('Các thành phần BCNF theo F: '+generated.map(p=>'('+fmt(p)+')').join(', ')+'.');
 result.push(['Phân rã theo BCNF',splitSteps]);
 const pieces=parts.trim()?parts.split(';').map(mask):generated;
 if(pieces.length>12||pieces.some(p=>p===0)||pieces.reduce((a,b)=>a|b,0)!==universe)throw Error('Phép tách cần 1–12 thành phần khác rỗng, hợp bằng R.');
 const tableau=chase(pieces,bits,f);
 const notes=['Kiểm tra '+pieces.map(p=>'('+fmt(p)+')').join(', ')+'.','Chase: đặt a ở cột thuộc thành phần, b riêng vào các ô còn lại. Đồng nhất các ô vế phải khi hai dòng trùng vế trái.'];
 tableau.forEach((r,i)=>notes.push('Dòng '+(i+1)+': '+r.map((v,j)=>v===j?'a'+(j+1):'b'+v).join(' · ')));
 notes.push(tableau.some(r=>r.every((v,j)=>v===j))?'Có dòng toàn a: kết nối không mất mát.':'Không có dòng toàn a: F không bảo đảm kết nối không mất mát.');
 let preserved=true;for(const [a,b] of f){let z=a,old;do{old=z;for(const p of pieces)z|=cs[z&p]&p}while(old!==z);
 if(!subset(b,z))preserved=false;notes.push('Chiếu các phụ thuộc lên từng thành phần rồi mở rộng {'+fmt(a)+'} được {'+fmt(z)+'}: '+(subset(b,z)?'giữ được ':'chưa suy ra ')+rule(a,b)+'.')}
 notes.push(preserved?'Phép tách bảo toàn F.':'Phép tách không bảo toàn F.');result.push(['Kiểm tra phép tách',notes]);return result;
}
