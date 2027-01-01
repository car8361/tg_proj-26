const sizes = ["bytes", "kilobytes", "megabytes", "gigabytes", "terabytes"]

export const readableBytes = (size: number) => {
	for (let i = 0; i < sizes.length; i++) {
		if (size / 1024 > 1) {
			size = size / 1024;
		} else {
			return `${size} ${sizes[i]}`
		}
	}
	return "undefined";
}