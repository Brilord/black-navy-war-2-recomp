// Physical digit keys preserve the ×2 modifier on shifted US and international layouts.
export function orderKey(event){
 const key=event.key?.toUpperCase()||'';
 return /^Digit[0-9]$/.test(event.code||'')?event.code.slice(-1):key;
}
