export const logDev = (...params: any) => {
	if (process.env.NODE_ENV === 'development') {
		console.log(...params);
	}
};
