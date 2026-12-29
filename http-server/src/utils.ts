export const isBigintParsable = (v: any): v is bigint | string | number => {
	console.log("ISPARSABLE: ", v, typeof v);
	if ((typeof v !== "string" && typeof v !== "number" && typeof v !== "bigint") || !/^\d+$/.test(String(v)) || BigInt(v) > 9223372036854775807n) return false;
	return true;
}

export const areBigintParsable = (v: any[]): v is bigint[] | string[] | number[] => {
	console.log("RECEIVED: ", v)
	if (v.length === 0) return false;
	for (const i of v) {
		if ((typeof i !== "string" && typeof i !== "number" && typeof i !== "bigint") || !/^\d+$/.test(String(i)) || BigInt(i) > 9223372036854775807n) return false;
	}
	return true;
}