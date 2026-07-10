// Test the bar element

describe('Bar element tests', function() {
	it('Should correctly identify as in range', function() {
		var bar = new Chart.elements.BarElement({
			base: 0,
			width: 4,
			x: 10,
			y: 15
		});

		expect(bar.inRange(10, 15)).toBe(true);
		expect(bar.inRange(10, 10)).toBe(true);
		expect(bar.inRange(10, 16)).toBe(false);
		expect(bar.inRange(5, 5)).toBe(false);

		// Test when the y is below the base (negative bar)
		var negativeBar = new Chart.elements.BarElement({
			base: 0,
			width: 4,
			x: 10,
			y: -15
		});

		expect(negativeBar.inRange(10, -16)).toBe(false);
		expect(negativeBar.inRange(10, 1)).toBe(false);
		expect(negativeBar.inRange(10, -5)).toBe(true);
	});

	it('should get the correct tooltip position', function() {
		var bar = new Chart.elements.BarElement({
			base: 0,
			width: 4,
			x: 10,
			y: 15
		});

		expect(bar.tooltipPosition()).toEqual({
			x: 10,
			y: 15,
		});

		// Test when the y is below the base (negative bar)
		var negativeBar = new Chart.elements.BarElement({
			base: -10,
			width: 4,
			x: 10,
			y: -15
		});

		expect(negativeBar.tooltipPosition()).toEqual({
			x: 10,
			y: -15,
		});
	});

	it('should get the center', function() {
		var bar = new Chart.elements.BarElement({
			base: 0,
			width: 4,
			x: 10,
			y: 15
		});

		expect(bar.getCenterPoint()).toEqual({x: 10, y: 7.5});
	});

	it('should draw a plain rectangle (no arcs) when borderRadius is 0', function() {
		var mockContext = window.createMockContext();

		var bar = new Chart.elements.BarElement({
			options: {
				backgroundColor: '#0f0',
				borderColor: '#00f',
				borderWidth: 0,
				borderSkipped: 'start',
				borderRadius: 0
			},
			horizontal: false,
			base: 100,
			x: 20,
			y: 40,
			width: 20,
			height: 60
		});

		bar.draw(mockContext);

		var calls = mockContext.getCalls();
		// No arcs are emitted for a square bar, and the fill stays a plain fillRect
		// so that borderRadius: 0 renders byte-identically to previous versions.
		expect(calls.filter(function(c) {
			return c.name === 'arc';
		}).length).toBe(0);
		expect(calls.filter(function(c) {
			return c.name === 'fillRect';
		}).length).toBe(1);
	});

	it('should draw a rounded rectangle when borderRadius is set', function() {
		var mockContext = window.createMockContext();

		var bar = new Chart.elements.BarElement({
			options: {
				backgroundColor: '#0f0',
				borderColor: '#00f',
				borderWidth: 0,
				borderSkipped: 'start',
				borderRadius: 5
			},
			horizontal: false,
			base: 100,
			x: 20,
			y: 40,
			width: 20,
			height: 60
		});

		bar.draw(mockContext);

		// The four corner arcs are emitted in order: topLeft, bottomLeft, bottomRight, topRight.
		// borderSkipped 'start' on a positive vertical bar maps to the bottom (base) edge,
		// so the two bottom corners stay square (radius 0) while the top corners are rounded.
		var radii = mockContext.getCalls().filter(function(c) {
			return c.name === 'arc';
		}).map(function(c) {
			return c.args[2];
		});

		expect(radii).toEqual([5, 0, 0, 5]);
	});

	it('should clamp the borderRadius to half the smallest bar dimension', function() {
		var mockContext = window.createMockContext();

		var bar = new Chart.elements.BarElement({
			options: {
				backgroundColor: '#0f0',
				borderColor: '#00f',
				borderWidth: 0,
				borderSkipped: false,
				borderRadius: 1000
			},
			horizontal: false,
			base: 100,
			x: 20,
			y: 40,
			width: 20,
			height: 60
		});

		bar.draw(mockContext);

		// bar is 20 wide / 60 tall -> radius clamped to min(width, height) / 2 = 10
		var radii = mockContext.getCalls().filter(function(c) {
			return c.name === 'arc';
		}).map(function(c) {
			return c.args[2];
		});

		expect(radii).toEqual([10, 10, 10, 10]);
	});

	it('should accept a per-corner borderRadius object', function() {
		var mockContext = window.createMockContext();

		var bar = new Chart.elements.BarElement({
			options: {
				backgroundColor: '#0f0',
				borderColor: '#00f',
				borderWidth: 0,
				borderSkipped: false,
				borderRadius: {topLeft: 3, topRight: 4, bottomLeft: 5, bottomRight: 6}
			},
			horizontal: false,
			base: 100,
			x: 20,
			y: 40,
			width: 20,
			height: 60
		});

		bar.draw(mockContext);

		// arc order: topLeft, bottomLeft, bottomRight, topRight
		var radii = mockContext.getCalls().filter(function(c) {
			return c.name === 'arc';
		}).map(function(c) {
			return c.args[2];
		});

		expect(radii).toEqual([3, 5, 6, 4]);
	});
});
