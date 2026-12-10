// node_modules/planck/dist/planck.mjs
var e = function(t, n) {
	return e = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(e, t) {
		e.__proto__ = t;
	} || function(e, t) {
		for (var n in t) Object.prototype.hasOwnProperty.call(t, n) && (e[n] = t[n]);
	}, e(t, n);
};
function t(t, n) {
	if (typeof n != "function" && n !== null) throw TypeError("Class extends value " + String(n) + " is not a constructor or null");
	e(t, n);
	function r() {
		this.constructor = t;
	}
	t.prototype = n === null ? Object.create(n) : (r.prototype = n.prototype, new r());
}
var n = function() {
	return n = Object.assign || function(e) {
		for (var t, n = 1, r = arguments.length; n < r; n++) for (var i in t = arguments[n], t) Object.prototype.hasOwnProperty.call(t, i) && (e[i] = t[i]);
		return e;
	}, n.apply(this, arguments);
}, r = function(e, t) {
	e ??= {};
	var r = n({}, e);
	for (var i in t) t.hasOwnProperty(i) && e[i] === void 0 && (r[i] = t[i]);
	if (typeof Object.getOwnPropertySymbols == "function") for (var a = Object.getOwnPropertySymbols(t), o = 0; o < a.length; o++) {
		var s = a[o];
		t.propertyIsEnumerable(s) && e[s] === void 0 && (r[s] = t[s]);
	}
	return r;
}, i = Math.random, a = 1e-9, o = Number.isFinite;
function s(e, t, n) {
	return t === void 0 ? (n = 1, t = 0) : n === void 0 && (n = t, t = 0), n > t ? (e = (e - t) % (n - t), e + (e < 0 ? n : t)) : (e = (e - n) % (t - n), e + (e <= 0 ? t : n));
}
function c(e, t, n) {
	return e < t ? t : e > n ? n : e;
}
var l = Object.create(Math);
l.EPSILON = a, l.isFinite = o, l.nextPowerOfTwo = function(e) {
	return e |= e >> 1, e |= e >> 2, e |= e >> 4, e |= e >> 8, e |= e >> 16, e + 1;
}, l.isPowerOfTwo = function(e) {
	return e > 0 && !(e & e - 1);
}, l.mod = s, l.clamp = c, l.random = function(e, t) {
	return e === void 0 ? (t = 1, e = 0) : t === void 0 && (t = e, e = 0), e === t ? e : i() * (t - e) + e;
};
var u = Math.abs, d = Math.sqrt, f = Math.max, p = Math.min, m = (function() {
	function e(t, n) {
		if (!(this instanceof e)) return new e(t, n);
		t === void 0 ? (this.x = 0, this.y = 0) : typeof t == "object" ? (this.x = t.x, this.y = t.y) : (this.x = t, this.y = n);
	}
	return e.prototype._serialize = function() {
		return {
			x: this.x,
			y: this.y
		};
	}, e._deserialize = function(t) {
		var n = Object.create(e.prototype);
		return n.x = t.x, n.y = t.y, n;
	}, e.zero = function() {
		var t = Object.create(e.prototype);
		return t.x = 0, t.y = 0, t;
	}, e.neo = function(t, n) {
		var r = Object.create(e.prototype);
		return r.x = t, r.y = n, r;
	}, e.clone = function(t) {
		return e.neo(t.x, t.y);
	}, e.prototype.toString = function() {
		return JSON.stringify(this);
	}, e.isValid = function(e) {
		return e != null && Number.isFinite(e.x) && Number.isFinite(e.y);
	}, e.assert = function(e) {}, e.prototype.clone = function() {
		return e.clone(this);
	}, e.prototype.setZero = function() {
		return this.x = 0, this.y = 0, this;
	}, e.prototype.set = function(e, t) {
		return typeof e == "object" ? (this.x = e.x, this.y = e.y) : (this.x = e, this.y = t), this;
	}, e.prototype.setNum = function(e, t) {
		return this.x = e, this.y = t, this;
	}, e.prototype.setVec2 = function(e) {
		return this.x = e.x, this.y = e.y, this;
	}, e.prototype.wSet = function(e, t, n, r) {
		return n !== void 0 || r !== void 0 ? this.setCombine(e, t, n, r) : this.setMul(e, t);
	}, e.prototype.setCombine = function(e, t, n, r) {
		var i = e * t.x + n * r.x, a = e * t.y + n * r.y;
		return this.x = i, this.y = a, this;
	}, e.prototype.setMul = function(e, t) {
		var n = e * t.x, r = e * t.y;
		return this.x = n, this.y = r, this;
	}, e.prototype.add = function(e) {
		return this.x += e.x, this.y += e.y, this;
	}, e.prototype.wAdd = function(e, t, n, r) {
		return n !== void 0 || r !== void 0 ? this.addCombine(e, t, n, r) : this.addMul(e, t);
	}, e.prototype.addCombine = function(e, t, n, r) {
		var i = e * t.x + n * r.x, a = e * t.y + n * r.y;
		return this.x += i, this.y += a, this;
	}, e.prototype.addMul = function(e, t) {
		var n = e * t.x, r = e * t.y;
		return this.x += n, this.y += r, this;
	}, e.prototype.wSub = function(e, t, n, r) {
		return n !== void 0 || r !== void 0 ? this.subCombine(e, t, n, r) : this.subMul(e, t);
	}, e.prototype.subCombine = function(e, t, n, r) {
		var i = e * t.x + n * r.x, a = e * t.y + n * r.y;
		return this.x -= i, this.y -= a, this;
	}, e.prototype.subMul = function(e, t) {
		var n = e * t.x, r = e * t.y;
		return this.x -= n, this.y -= r, this;
	}, e.prototype.sub = function(e) {
		return this.x -= e.x, this.y -= e.y, this;
	}, e.prototype.mul = function(e) {
		return this.x *= e, this.y *= e, this;
	}, e.prototype.length = function() {
		return e.lengthOf(this);
	}, e.prototype.lengthSquared = function() {
		return e.lengthSquared(this);
	}, e.prototype.normalize = function() {
		var e = this.length();
		if (e < a) return 0;
		var t = 1 / e;
		return this.x *= t, this.y *= t, e;
	}, e.normalize = function(t) {
		var n = e.lengthOf(t);
		if (n < a) return e.zero();
		var r = 1 / n;
		return e.neo(t.x * r, t.y * r);
	}, e.lengthOf = function(e) {
		return d(e.x * e.x + e.y * e.y);
	}, e.lengthSquared = function(e) {
		return e.x * e.x + e.y * e.y;
	}, e.distance = function(e, t) {
		var n = e.x - t.x, r = e.y - t.y;
		return d(n * n + r * r);
	}, e.distanceSquared = function(e, t) {
		var n = e.x - t.x, r = e.y - t.y;
		return n * n + r * r;
	}, e.areEqual = function(e, t) {
		return e === t || typeof t == "object" && !!t && e.x === t.x && e.y === t.y;
	}, e.skew = function(t) {
		return e.neo(-t.y, t.x);
	}, e.dot = function(e, t) {
		return e.x * t.x + e.y * t.y;
	}, e.cross = function(t, n) {
		return typeof n == "number" ? e.neo(n * t.y, -n * t.x) : typeof t == "number" ? e.neo(-t * n.y, t * n.x) : t.x * n.y - t.y * n.x;
	}, e.crossVec2Vec2 = function(e, t) {
		return e.x * t.y - e.y * t.x;
	}, e.crossVec2Num = function(t, n) {
		return e.neo(n * t.y, -n * t.x);
	}, e.crossNumVec2 = function(t, n) {
		return e.neo(-t * n.y, t * n.x);
	}, e.addCross = function(t, n, r) {
		if (typeof r == "number") return e.neo(r * n.y + t.x, -r * n.x + t.y);
		if (typeof n == "number") return e.neo(-n * r.y + t.x, n * r.x + t.y);
	}, e.addCrossVec2Num = function(t, n, r) {
		return e.neo(r * n.y + t.x, -r * n.x + t.y);
	}, e.addCrossNumVec2 = function(t, n, r) {
		return e.neo(-n * r.y + t.x, n * r.x + t.y);
	}, e.add = function(t, n) {
		return e.neo(t.x + n.x, t.y + n.y);
	}, e.wAdd = function(t, n, r, i) {
		return r !== void 0 || i !== void 0 ? e.combine(t, n, r, i) : e.mulNumVec2(t, n);
	}, e.combine = function(t, n, r, i) {
		return e.zero().setCombine(t, n, r, i);
	}, e.sub = function(t, n) {
		return e.neo(t.x - n.x, t.y - n.y);
	}, e.mul = function(t, n) {
		if (typeof t == "object") return e.neo(t.x * n, t.y * n);
		if (typeof n == "object") return e.neo(t * n.x, t * n.y);
	}, e.mulVec2Num = function(t, n) {
		return e.neo(t.x * n, t.y * n);
	}, e.mulNumVec2 = function(t, n) {
		return e.neo(t * n.x, t * n.y);
	}, e.prototype.neg = function() {
		return this.x = -this.x, this.y = -this.y, this;
	}, e.neg = function(t) {
		return e.neo(-t.x, -t.y);
	}, e.abs = function(t) {
		return e.neo(u(t.x), u(t.y));
	}, e.mid = function(t, n) {
		return e.neo((t.x + n.x) * .5, (t.y + n.y) * .5);
	}, e.upper = function(t, n) {
		return e.neo(f(t.x, n.x), f(t.y, n.y));
	}, e.lower = function(t, n) {
		return e.neo(p(t.x, n.x), p(t.y, n.y));
	}, e.prototype.clamp = function(e) {
		var t = this.x * this.x + this.y * this.y;
		if (t > e * e) {
			var n = e / d(t);
			this.x *= n, this.y *= n;
		}
		return this;
	}, e.clamp = function(t, n) {
		var r = e.neo(t.x, t.y);
		return r.clamp(n), r;
	}, e.clampVec2 = function(e, t, n) {
		return {
			x: c(e.x, t?.x, n?.x),
			y: c(e.y, t?.y, n?.y)
		};
	}, e.scaleFn = function(t, n) {
		return function(r) {
			return e.neo(r.x * t, r.y * n);
		};
	}, e.translateFn = function(t, n) {
		return function(r) {
			return e.neo(r.x + t, r.y + n);
		};
	}, e;
})(), h = Math.max, g = Math.min, _ = (function() {
	function e(t, n) {
		if (!(this instanceof e)) return new e(t, n);
		this.lowerBound = m.zero(), this.upperBound = m.zero(), typeof t == "object" && this.lowerBound.setVec2(t), typeof n == "object" ? this.upperBound.setVec2(n) : typeof t == "object" && this.upperBound.setVec2(t);
	}
	return e.prototype.isValid = function() {
		return e.isValid(this);
	}, e.isValid = function(e) {
		return e != null && m.isValid(e.lowerBound) && m.isValid(e.upperBound) && m.sub(e.upperBound, e.lowerBound).lengthSquared() >= 0;
	}, e.assert = function(e) {}, e.prototype.getCenter = function() {
		return m.neo((this.lowerBound.x + this.upperBound.x) * .5, (this.lowerBound.y + this.upperBound.y) * .5);
	}, e.prototype.getExtents = function() {
		return m.neo((this.upperBound.x - this.lowerBound.x) * .5, (this.upperBound.y - this.lowerBound.y) * .5);
	}, e.prototype.getPerimeter = function() {
		return 2 * (this.upperBound.x - this.lowerBound.x + this.upperBound.y - this.lowerBound.y);
	}, e.prototype.combine = function(e, t) {
		t ||= this;
		var n = e.lowerBound, r = e.upperBound, i = t.lowerBound, a = t.upperBound, o = g(n.x, i.x), s = g(n.y, i.y), c = h(a.x, r.x), l = h(a.y, r.y);
		this.lowerBound.setNum(o, s), this.upperBound.setNum(c, l);
	}, e.prototype.combinePoints = function(e, t) {
		this.lowerBound.setNum(g(e.x, t.x), g(e.y, t.y)), this.upperBound.setNum(h(e.x, t.x), h(e.y, t.y));
	}, e.prototype.set = function(e) {
		this.lowerBound.setNum(e.lowerBound.x, e.lowerBound.y), this.upperBound.setNum(e.upperBound.x, e.upperBound.y);
	}, e.prototype.contains = function(e) {
		var t = !0;
		return t &&= this.lowerBound.x <= e.lowerBound.x, t &&= this.lowerBound.y <= e.lowerBound.y, t &&= e.upperBound.x <= this.upperBound.x, t &&= e.upperBound.y <= this.upperBound.y, t;
	}, e.prototype.extend = function(t) {
		return e.extend(this, t), this;
	}, e.extend = function(e, t) {
		return e.lowerBound.x -= t, e.lowerBound.y -= t, e.upperBound.x += t, e.upperBound.y += t, e;
	}, e.testOverlap = function(e, t) {
		var n = t.lowerBound.x - e.upperBound.x, r = e.lowerBound.x - t.upperBound.x, i = t.lowerBound.y - e.upperBound.y, a = e.lowerBound.y - t.upperBound.y;
		return !(n > 0 || i > 0 || r > 0 || a > 0);
	}, e.areEqual = function(e, t) {
		return m.areEqual(e.lowerBound, t.lowerBound) && m.areEqual(e.upperBound, t.upperBound);
	}, e.diff = function(e, t) {
		var n = h(0, g(e.upperBound.x, t.upperBound.x) - h(t.lowerBound.x, e.lowerBound.x)), r = h(0, g(e.upperBound.y, t.upperBound.y) - h(t.lowerBound.y, e.lowerBound.y)), i = e.upperBound.x - e.lowerBound.x, a = e.upperBound.y - e.lowerBound.y, o = t.upperBound.x - t.lowerBound.x, s = t.upperBound.y - t.lowerBound.y;
		return i * a + o * s - n * r;
	}, e.prototype.rayCast = function(e, t) {
		var n = -1e400, r = 1e400, i = t.p1, o = m.sub(t.p2, t.p1), s = m.abs(o), c = m.zero();
		if (s.x < a) {
			if (i.x < this.lowerBound.x || this.upperBound.x < i.x) return !1;
		} else {
			var l = 1 / o.x, u = (this.lowerBound.x - i.x) * l, d = (this.upperBound.x - i.x) * l, f = -1;
			if (u > d) {
				var p = u;
				u = d, d = p, f = 1;
			}
			if (u > n && (c.setZero(), c.x = f, n = u), r = g(r, d), n > r) return !1;
		}
		if (s.y < a) {
			if (i.y < this.lowerBound.y || this.upperBound.y < i.y) return !1;
		} else {
			var l = 1 / o.y, u = (this.lowerBound.y - i.y) * l, d = (this.upperBound.y - i.y) * l, f = -1;
			if (u > d) {
				var p = u;
				u = d, d = p, f = 1;
			}
			if (u > n && (c.setZero(), c.y = f, n = u), r = g(r, d), n > r) return !1;
		}
		return n < 0 || t.maxFraction < n ? !1 : (e.fraction = n, e.normal = c, !0);
	}, e.prototype.toString = function() {
		return JSON.stringify(this);
	}, e.combinePoints = function(e, t, n) {
		return e.lowerBound.x = g(t.x, n.x), e.lowerBound.y = g(t.y, n.y), e.upperBound.x = h(t.x, n.x), e.upperBound.y = h(t.y, n.y), e;
	}, e.combinedPerimeter = function(e, t) {
		var n = g(e.lowerBound.x, t.lowerBound.x), r = g(e.lowerBound.y, t.lowerBound.y), i = h(e.upperBound.x, t.upperBound.x), a = h(e.upperBound.y, t.upperBound.y);
		return 2 * (i - n + a - r);
	}, e;
})(), v = Math.PI, y = (function() {
	function e() {}
	return Object.defineProperty(e, "polygonRadius", {
		get: function() {
			return 2 * e.linearSlop;
		},
		enumerable: !1,
		configurable: !0
	}), e.lengthUnitsPerMeter = 1, e.maxManifoldPoints = 2, e.maxPolygonVertices = 12, e.aabbExtension = .1, e.aabbMultiplier = 2, e.linearSlop = .005, e.angularSlop = 2 / 180 * v, e.maxSubSteps = 8, e.maxTOIContacts = 32, e.maxTOIIterations = 20, e.maxDistanceIterations = 20, e.velocityThreshold = 1, e.maxLinearCorrection = .2, e.maxAngularCorrection = 8 / 180 * v, e.maxTranslation = 2, e.maxRotation = .5 * v, e.baumgarte = .2, e.toiBaugarte = .75, e.timeToSleep = .5, e.linearSleepTolerance = .01, e.angularSleepTolerance = 2 / 180 * v, e;
})(), b = (function() {
	function e() {}
	return Object.defineProperty(e, "maxManifoldPoints", {
		get: function() {
			return y.maxManifoldPoints;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "maxPolygonVertices", {
		get: function() {
			return y.maxPolygonVertices;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "aabbExtension", {
		get: function() {
			return y.aabbExtension * y.lengthUnitsPerMeter;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "aabbMultiplier", {
		get: function() {
			return y.aabbMultiplier;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "linearSlop", {
		get: function() {
			return y.linearSlop * y.lengthUnitsPerMeter;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "linearSlopSquared", {
		get: function() {
			return y.linearSlop * y.lengthUnitsPerMeter * y.linearSlop * y.lengthUnitsPerMeter;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "angularSlop", {
		get: function() {
			return y.angularSlop;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "polygonRadius", {
		get: function() {
			return 2 * y.linearSlop;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "maxSubSteps", {
		get: function() {
			return y.maxSubSteps;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "maxTOIContacts", {
		get: function() {
			return y.maxTOIContacts;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "maxTOIIterations", {
		get: function() {
			return y.maxTOIIterations;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "maxDistanceIterations", {
		get: function() {
			return y.maxDistanceIterations;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "velocityThreshold", {
		get: function() {
			return y.velocityThreshold * y.lengthUnitsPerMeter;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "maxLinearCorrection", {
		get: function() {
			return y.maxLinearCorrection * y.lengthUnitsPerMeter;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "maxAngularCorrection", {
		get: function() {
			return y.maxAngularCorrection;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "maxTranslation", {
		get: function() {
			return y.maxTranslation * y.lengthUnitsPerMeter;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "maxTranslationSquared", {
		get: function() {
			return y.maxTranslation * y.lengthUnitsPerMeter * y.maxTranslation * y.lengthUnitsPerMeter;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "maxRotation", {
		get: function() {
			return y.maxRotation;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "maxRotationSquared", {
		get: function() {
			return y.maxRotation * y.maxRotation;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "baumgarte", {
		get: function() {
			return y.baumgarte;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "toiBaugarte", {
		get: function() {
			return y.toiBaugarte;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "timeToSleep", {
		get: function() {
			return y.timeToSleep;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "linearSleepTolerance", {
		get: function() {
			return y.linearSleepTolerance * y.lengthUnitsPerMeter;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "linearSleepToleranceSqr", {
		get: function() {
			return y.linearSleepTolerance * y.lengthUnitsPerMeter * y.linearSleepTolerance * y.lengthUnitsPerMeter;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "angularSleepTolerance", {
		get: function() {
			return y.angularSleepTolerance;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "angularSleepToleranceSqr", {
		get: function() {
			return y.angularSleepTolerance * y.angularSleepTolerance;
		},
		enumerable: !1,
		configurable: !0
	}), e;
})(), x = (function() {
	function e(e) {
		this._list = [], this._max = 1e400, this._hasCreateFn = !1, this._createCount = 0, this._hasAllocateFn = !1, this._allocateCount = 0, this._hasReleaseFn = !1, this._releaseCount = 0, this._hasDisposeFn = !1, this._disposeCount = 0, this._list = [], this._max = e.max || this._max, this._createFn = e.create, this._hasCreateFn = typeof this._createFn == "function", this._allocateFn = e.allocate, this._hasAllocateFn = typeof this._allocateFn == "function", this._releaseFn = e.release, this._hasReleaseFn = typeof this._releaseFn == "function", this._disposeFn = e.dispose, this._hasDisposeFn = typeof this._disposeFn == "function";
	}
	return e.prototype.max = function(e) {
		return typeof e == "number" ? (this._max = e, this) : this._max;
	}, e.prototype.size = function() {
		return this._list.length;
	}, e.prototype.allocate = function() {
		var e;
		return this._list.length > 0 ? e = this._list.shift() : (this._createCount++, e = this._hasCreateFn ? this._createFn() : {}), this._allocateCount++, this._hasAllocateFn && this._allocateFn(e), e;
	}, e.prototype.release = function(e) {
		this._list.length < this._max ? (this._releaseCount++, this._hasReleaseFn && this._releaseFn(e), this._list.push(e)) : (this._disposeCount++, this._hasDisposeFn && (e = this._disposeFn(e)));
	}, e.prototype.toString = function() {
		return " +" + this._createCount + " >" + this._allocateCount + " <" + this._releaseCount + " -" + this._disposeCount + " =" + this._list.length + "/" + this._max;
	}, e;
})(), S = Math.abs, C = Math.max, w = (function() {
	function e(e) {
		this.aabb = new _(), this.userData = null, this.parent = null, this.child1 = null, this.child2 = null, this.height = -1, this.id = e;
	}
	return e.prototype.toString = function() {
		return this.id + ": " + this.userData;
	}, e.prototype.isLeaf = function() {
		return this.child1 == null;
	}, e;
})(), T = new x({
	create: function() {
		return new w();
	},
	release: function(e) {
		e.userData = null, e.parent = null, e.child1 = null, e.child2 = null, e.height = -1, e.id = void 0;
	}
}), E = (function() {
	function e() {
		this.inputPool = new x({
			create: function() {
				return {};
			},
			release: function(e) {}
		}), this.stackPool = new x({
			create: function() {
				return [];
			},
			release: function(e) {
				e.length = 0;
			}
		}), this.iteratorPool = new x({
			create: function() {
				return new D();
			},
			release: function(e) {
				e.close();
			}
		}), this.m_root = null, this.m_nodes = {}, this.m_lastProxyId = 0;
	}
	return e.prototype.getUserData = function(e) {
		return this.m_nodes[e].userData;
	}, e.prototype.getFatAABB = function(e) {
		return this.m_nodes[e].aabb;
	}, e.prototype.allocateNode = function() {
		var e = T.allocate();
		return e.id = ++this.m_lastProxyId, this.m_nodes[e.id] = e, e;
	}, e.prototype.freeNode = function(e) {
		delete this.m_nodes[e.id], T.release(e);
	}, e.prototype.createProxy = function(e, t) {
		var n = this.allocateNode();
		return n.aabb.set(e), _.extend(n.aabb, b.aabbExtension), n.userData = t, n.height = 0, this.insertLeaf(n), n.id;
	}, e.prototype.destroyProxy = function(e) {
		var t = this.m_nodes[e];
		this.removeLeaf(t), this.freeNode(t);
	}, e.prototype.moveProxy = function(e, t, n) {
		var r = this.m_nodes[e];
		return !r.aabb.contains(t) && (this.removeLeaf(r), r.aabb.set(t), t = r.aabb, _.extend(t, b.aabbExtension), n.x < 0 ? t.lowerBound.x += n.x * b.aabbMultiplier : t.upperBound.x += n.x * b.aabbMultiplier, n.y < 0 ? t.lowerBound.y += n.y * b.aabbMultiplier : t.upperBound.y += n.y * b.aabbMultiplier, this.insertLeaf(r), !0);
	}, e.prototype.insertLeaf = function(e) {
		if (this.m_root == null) this.m_root = e, this.m_root.parent = null;
		else {
			for (var t = e.aabb, n = this.m_root; !n.isLeaf();) {
				var r = n.child1, i = n.child2, a = n.aabb.getPerimeter(), o = _.combinedPerimeter(n.aabb, t), s = 2 * o, c = 2 * (o - a), l = _.combinedPerimeter(t, r.aabb) + c;
				if (!r.isLeaf()) {
					var u = r.aabb.getPerimeter();
					l -= u;
				}
				var d = _.combinedPerimeter(t, i.aabb) + c;
				if (!i.isLeaf()) {
					var u = i.aabb.getPerimeter();
					d -= u;
				}
				if (s < l && s < d) break;
				n = l < d ? r : i;
			}
			var f = n, p = f.parent, m = this.allocateNode();
			for (m.parent = p, m.userData = null, m.aabb.combine(t, f.aabb), m.height = f.height + 1, p == null ? (m.child1 = f, m.child2 = e, f.parent = m, e.parent = m, this.m_root = m) : (p.child1 === f ? p.child1 = m : p.child2 = m, m.child1 = f, m.child2 = e, f.parent = m, e.parent = m), n = e.parent; n != null;) {
				n = this.balance(n);
				var r = n.child1, i = n.child2;
				n.height = 1 + C(r.height, i.height), n.aabb.combine(r.aabb, i.aabb), n = n.parent;
			}
		}
	}, e.prototype.removeLeaf = function(e) {
		if (e === this.m_root) this.m_root = null;
		else {
			var t = e.parent, n = t.parent, r = t.child1 === e ? t.child2 : t.child1;
			if (n != null) {
				n.child1 === t ? n.child1 = r : n.child2 = r, r.parent = n, this.freeNode(t);
				for (var i = n; i != null;) {
					i = this.balance(i);
					var a = i.child1, o = i.child2;
					i.aabb.combine(a.aabb, o.aabb), i.height = 1 + C(a.height, o.height), i = i.parent;
				}
			} else this.m_root = r, r.parent = null, this.freeNode(t);
		}
	}, e.prototype.balance = function(e) {
		var t = e;
		if (t.isLeaf() || t.height < 2) return e;
		var n = t.child1, r = t.child2, i = r.height - n.height;
		if (i > 1) {
			var a = r.child1, o = r.child2;
			return r.child1 = t, r.parent = t.parent, t.parent = r, r.parent == null ? this.m_root = r : r.parent.child1 === e ? r.parent.child1 = r : r.parent.child2 = r, a.height > o.height ? (r.child2 = a, t.child2 = o, o.parent = t, t.aabb.combine(n.aabb, o.aabb), r.aabb.combine(t.aabb, a.aabb), t.height = 1 + C(n.height, o.height), r.height = 1 + C(t.height, a.height)) : (r.child2 = o, t.child2 = a, a.parent = t, t.aabb.combine(n.aabb, a.aabb), r.aabb.combine(t.aabb, o.aabb), t.height = 1 + C(n.height, a.height), r.height = 1 + C(t.height, o.height)), r;
		}
		if (i < -1) {
			var s = n.child1, c = n.child2;
			return n.child1 = t, n.parent = t.parent, t.parent = n, n.parent == null ? this.m_root = n : n.parent.child1 === t ? n.parent.child1 = n : n.parent.child2 = n, s.height > c.height ? (n.child2 = s, t.child1 = c, c.parent = t, t.aabb.combine(r.aabb, c.aabb), n.aabb.combine(t.aabb, s.aabb), t.height = 1 + C(r.height, c.height), n.height = 1 + C(t.height, s.height)) : (n.child2 = c, t.child1 = s, s.parent = t, t.aabb.combine(r.aabb, s.aabb), n.aabb.combine(t.aabb, c.aabb), t.height = 1 + C(r.height, s.height), n.height = 1 + C(t.height, c.height)), n;
		}
		return t;
	}, e.prototype.getHeight = function() {
		return this.m_root == null ? 0 : this.m_root.height;
	}, e.prototype.getAreaRatio = function() {
		if (this.m_root == null) return 0;
		for (var e = this.m_root.aabb.getPerimeter(), t = 0, n, r = this.iteratorPool.allocate().preorder(this.m_root); n = r.next();) n.height < 0 || (t += n.aabb.getPerimeter());
		return this.iteratorPool.release(r), t / e;
	}, e.prototype.computeHeight = function(e) {
		var t = e === void 0 ? this.m_root : this.m_nodes[e];
		return t.isLeaf() ? 0 : 1 + C(this.computeHeight(t.child1.id), this.computeHeight(t.child2.id));
	}, e.prototype.validateStructure = function(e) {
		if (e != null) {
			this.m_root;
			var t = e.child1, n = e.child2;
			e.isLeaf() || (this.validateStructure(t), this.validateStructure(n));
		}
	}, e.prototype.validateMetrics = function(e) {
		if (e != null) {
			var t = e.child1, n = e.child2;
			e.isLeaf() || (this.validateMetrics(t), this.validateMetrics(n));
		}
	}, e.prototype.validate = function() {}, e.prototype.getMaxBalance = function() {
		for (var e = 0, t, n = this.iteratorPool.allocate().preorder(this.m_root); t = n.next();) if (!(t.height <= 1)) {
			var r = S(t.child2.height - t.child1.height);
			e = C(e, r);
		}
		return this.iteratorPool.release(n), e;
	}, e.prototype.rebuildBottomUp = function() {
		for (var e = [], t = 0, n, r = this.iteratorPool.allocate().preorder(this.m_root); n = r.next();) n.height < 0 || (n.isLeaf() ? (n.parent = null, e[t] = n, ++t) : this.freeNode(n));
		for (this.iteratorPool.release(r); t > 1;) {
			for (var i = 1e400, a = -1, o = -1, s = 0; s < t; ++s) for (var c = e[s].aabb, l = s + 1; l < t; ++l) {
				var u = e[l].aabb, d = _.combinedPerimeter(c, u);
				d < i && (a = s, o = l, i = d);
			}
			var f = e[a], p = e[o], m = this.allocateNode();
			m.child1 = f, m.child2 = p, m.height = 1 + C(f.height, p.height), m.aabb.combine(f.aabb, p.aabb), m.parent = null, f.parent = m, p.parent = m, e[o] = e[t - 1], e[a] = m, --t;
		}
		this.m_root = e[0];
	}, e.prototype.shiftOrigin = function(e) {
		for (var t, n = this.iteratorPool.allocate().preorder(this.m_root); t = n.next();) {
			var r = t.aabb;
			r.lowerBound.x -= e.x, r.lowerBound.y -= e.y, r.upperBound.x -= e.x, r.upperBound.y -= e.y;
		}
		this.iteratorPool.release(n);
	}, e.prototype.query = function(e, t) {
		var n = this.stackPool.allocate();
		for (n.push(this.m_root); n.length > 0;) {
			var r = n.pop();
			if (r != null && _.testOverlap(r.aabb, e)) {
				if (r.isLeaf()) {
					if (t(r.id) === !1) return;
				} else n.push(r.child1), n.push(r.child2);
			}
		}
		this.stackPool.release(n);
	}, e.prototype.rayCast = function(e, t) {
		var n = e.p1, r = e.p2, i = m.sub(r, n);
		i.normalize();
		var a = m.crossNumVec2(1, i), o = m.abs(a), s = e.maxFraction, c = new _(), l = m.combine(1 - s, n, s, r);
		c.combinePoints(n, l);
		var u = this.stackPool.allocate(), d = this.inputPool.allocate();
		for (u.push(this.m_root); u.length > 0;) {
			var f = u.pop();
			if (f != null && _.testOverlap(f.aabb, c) !== !1) {
				var p = f.aabb.getCenter(), h = f.aabb.getExtents();
				if (!(S(m.dot(a, m.sub(n, p))) - m.dot(o, h) > 0)) {
					if (f.isLeaf()) {
						d.p1 = m.clone(e.p1), d.p2 = m.clone(e.p2), d.maxFraction = s;
						var g = t(d, f.id);
						if (g === 0) break;
						g > 0 && (s = g, l = m.combine(1 - s, n, s, r), c.combinePoints(n, l));
					} else u.push(f.child1), u.push(f.child2);
				}
			}
		}
		this.stackPool.release(u), this.inputPool.release(d);
	}, e;
})(), D = (function() {
	function e() {
		this.parents = [], this.states = [];
	}
	return e.prototype.preorder = function(e) {
		return this.parents.length = 0, this.parents.push(e), this.states.length = 0, this.states.push(0), this;
	}, e.prototype.next = function() {
		for (; this.parents.length > 0;) {
			var e = this.parents.length - 1, t = this.parents[e];
			if (this.states[e] === 0) return this.states[e] = 1, t;
			if (this.states[e] === 1 && (this.states[e] = 2, t.child1)) return this.parents.push(t.child1), this.states.push(1), t.child1;
			if (this.states[e] === 2 && (this.states[e] = 3, t.child2)) return this.parents.push(t.child2), this.states.push(1), t.child2;
			this.parents.pop(), this.states.pop();
		}
	}, e.prototype.close = function() {
		this.parents.length = 0;
	}, e;
})(), O = Math.max, k = Math.min, ee = (function() {
	function e() {
		var e = this;
		this.m_tree = new E(), this.m_moveBuffer = [], this.query = function(t, n) {
			e.m_tree.query(t, n);
		}, this.queryCallback = function(t) {
			if (t === e.m_queryProxyId) return !0;
			var n = k(t, e.m_queryProxyId), r = O(t, e.m_queryProxyId), i = e.m_tree.getUserData(n), a = e.m_tree.getUserData(r);
			return e.m_callback(i, a), !0;
		};
	}
	return e.prototype.getUserData = function(e) {
		return this.m_tree.getUserData(e);
	}, e.prototype.testOverlap = function(e, t) {
		var n = this.m_tree.getFatAABB(e), r = this.m_tree.getFatAABB(t);
		return _.testOverlap(n, r);
	}, e.prototype.getFatAABB = function(e) {
		return this.m_tree.getFatAABB(e);
	}, e.prototype.getProxyCount = function() {
		return this.m_moveBuffer.length;
	}, e.prototype.getTreeHeight = function() {
		return this.m_tree.getHeight();
	}, e.prototype.getTreeBalance = function() {
		return this.m_tree.getMaxBalance();
	}, e.prototype.getTreeQuality = function() {
		return this.m_tree.getAreaRatio();
	}, e.prototype.rayCast = function(e, t) {
		this.m_tree.rayCast(e, t);
	}, e.prototype.shiftOrigin = function(e) {
		this.m_tree.shiftOrigin(e);
	}, e.prototype.createProxy = function(e, t) {
		var n = this.m_tree.createProxy(e, t);
		return this.bufferMove(n), n;
	}, e.prototype.destroyProxy = function(e) {
		this.unbufferMove(e), this.m_tree.destroyProxy(e);
	}, e.prototype.moveProxy = function(e, t, n) {
		this.m_tree.moveProxy(e, t, n) && this.bufferMove(e);
	}, e.prototype.touchProxy = function(e) {
		this.bufferMove(e);
	}, e.prototype.bufferMove = function(e) {
		this.m_moveBuffer.push(e);
	}, e.prototype.unbufferMove = function(e) {
		for (var t = 0; t < this.m_moveBuffer.length; ++t) this.m_moveBuffer[t] === e && (this.m_moveBuffer[t] = null);
	}, e.prototype.updatePairs = function(e) {
		for (this.m_callback = e; this.m_moveBuffer.length > 0;) if (this.m_queryProxyId = this.m_moveBuffer.pop(), this.m_queryProxyId !== null) {
			var t = this.m_tree.getFatAABB(this.m_queryProxyId);
			this.m_tree.query(t, this.queryCallback);
		}
	}, e;
})(), A = Math.sin, te = Math.cos, ne = Math.sqrt;
function j(e, t) {
	return {
		x: e,
		y: t
	};
}
function re(e) {
	return {
		s: A(e),
		c: te(e)
	};
}
function M(e, t, n) {
	return e.x = t, e.y = n, e;
}
function N(e, t) {
	return e.x = t.x, e.y = t.y, e;
}
function P(e) {
	return e.x = 0, e.y = 0, e;
}
function ie(e) {
	return e.x = -e.x, e.y = -e.y, e;
}
function ae(e, t) {
	return e.x += t.x, e.y += t.y, e;
}
function oe(e, t, n) {
	return e.x = t.x + n.x, e.y = t.y + n.y, e;
}
function se(e, t) {
	return e.x -= t.x, e.y -= t.y, e;
}
function F(e, t, n) {
	return e.x = t.x - n.x, e.y = t.y - n.y, e;
}
function ce(e, t) {
	return e.x *= t, e.y *= t, e;
}
function I(e, t, n) {
	return e.x = t * n.x, e.y = t * n.y, e;
}
function le(e, t, n) {
	return e.x += t * n.x, e.y += t * n.y, e;
}
function ue(e, t, n) {
	return e.x -= t * n.x, e.y -= t * n.y, e;
}
function L(e, t, n, r, i) {
	return e.x = t * n.x + r * i.x, e.y = t * n.y + r * i.y, e;
}
function de(e, t, n, r, i, a, o) {
	return e.x = t * n.x + r * i.x + a * o.x, e.y = t * n.y + r * i.y + a * o.y, e;
}
function fe(e) {
	var t = ne(e.x * e.x + e.y * e.y);
	if (t !== 0) {
		var n = 1 / t;
		e.x *= n, e.y *= n;
	}
	return t;
}
function pe(e) {
	var t = ne(e.x * e.x + e.y * e.y);
	if (t > 0) {
		var n = 1 / t;
		e.x *= n, e.y *= n;
	}
	return e;
}
function me(e, t, n) {
	var r = n * t.y, i = -n * t.x;
	return e.x = r, e.y = i, e;
}
function he(e, t, n) {
	var r = -t * n.y, i = t * n.x;
	return e.x = r, e.y = i, e;
}
function R(e, t) {
	return e.x * t.y - e.y * t.x;
}
function z(e, t) {
	return e.x * t.x + e.y * t.y;
}
function ge(e) {
	return e.x * e.x + e.y * e.y;
}
function _e(e, t) {
	var n = e.x - t.x, r = e.y - t.y;
	return ne(n * n + r * r);
}
function ve(e, t) {
	var n = e.x - t.x, r = e.y - t.y;
	return n * n + r * r;
}
function ye(e, t) {
	return e.c = te(t), e.s = A(t), e;
}
function be(e, t, n) {
	return e.x = t.c * n.x - t.s * n.y, e.y = t.s * n.x + t.c * n.y, e;
}
function xe(e, t, n) {
	var r = t.c * n.x + t.s * n.y, i = -t.s * n.x + t.c * n.y;
	return e.x = r, e.y = i, e;
}
function Se(e, t, n, r) {
	var i = t.c * r.x + t.s * r.y, a = -t.s * r.x + t.c * r.y, o = n.c * i - n.s * a, s = n.s * i + n.c * a;
	return e.x = o, e.y = s, e;
}
function Ce(e, t, n) {
	return {
		p: j(e, t),
		q: re(n)
	};
}
function we(e, t) {
	return e.p.x = t.p.x, e.p.y = t.p.y, e.q.s = t.q.s, e.q.c = t.q.c, e;
}
function B(e, t, n) {
	var r = t.q.c * n.x - t.q.s * n.y + t.p.x, i = t.q.s * n.x + t.q.c * n.y + t.p.y;
	return e.x = r, e.y = i, e;
}
function Te(e, t, n) {
	var r = n.x - t.p.x, i = n.y - t.p.y, a = t.q.c * r + t.q.s * i, o = -t.q.s * r + t.q.c * i;
	return e.x = a, e.y = o, e;
}
function Ee(e, t, n, r) {
	var i = t.q.c * r.x - t.q.s * r.y + t.p.x, a = t.q.s * r.x + t.q.c * r.y + t.p.y, o = i - n.p.x, s = a - n.p.y, c = n.q.c * o + n.q.s * s, l = -n.q.s * o + n.q.c * s;
	return e.x = c, e.y = l, e;
}
function De(e, t, n) {
	var r = t.q.c * n.q.c + t.q.s * n.q.s, i = t.q.c * n.q.s - t.q.s * n.q.c, a = t.q.c * (n.p.x - t.p.x) + t.q.s * (n.p.y - t.p.y), o = -t.q.s * (n.p.x - t.p.x) + t.q.c * (n.p.y - t.p.y);
	return e.q.c = r, e.q.s = i, e.p.x = a, e.p.y = o, e;
}
var Oe = Math.sin, ke = Math.cos, Ae = Math.atan2, V = (function() {
	function e(t) {
		if (!(this instanceof e)) return new e(t);
		typeof t == "number" ? this.setAngle(t) : typeof t == "object" ? this.setRot(t) : this.setIdentity();
	}
	return e.neo = function(t) {
		var n = Object.create(e.prototype);
		return n.setAngle(t), n;
	}, e.clone = function(t) {
		var n = Object.create(e.prototype);
		return n.s = t.s, n.c = t.c, n;
	}, e.identity = function() {
		var t = Object.create(e.prototype);
		return t.s = 0, t.c = 1, t;
	}, e.isValid = function(e) {
		return e != null && Number.isFinite(e.s) && Number.isFinite(e.c);
	}, e.assert = function(e) {}, e.prototype.setIdentity = function() {
		this.s = 0, this.c = 1;
	}, e.prototype.set = function(e) {
		typeof e == "object" ? (this.s = e.s, this.c = e.c) : (this.s = Oe(e), this.c = ke(e));
	}, e.prototype.setRot = function(e) {
		this.s = e.s, this.c = e.c;
	}, e.prototype.setAngle = function(e) {
		this.s = Oe(e), this.c = ke(e);
	}, e.prototype.getAngle = function() {
		return Ae(this.s, this.c);
	}, e.prototype.getXAxis = function() {
		return m.neo(this.c, this.s);
	}, e.prototype.getYAxis = function() {
		return m.neo(-this.s, this.c);
	}, e.mul = function(t, n) {
		if ("c" in n && "s" in n) {
			var r = e.identity();
			return r.s = t.s * n.c + t.c * n.s, r.c = t.c * n.c - t.s * n.s, r;
		}
		if ("x" in n && "y" in n) return m.neo(t.c * n.x - t.s * n.y, t.s * n.x + t.c * n.y);
	}, e.mulRot = function(t, n) {
		var r = e.identity();
		return r.s = t.s * n.c + t.c * n.s, r.c = t.c * n.c - t.s * n.s, r;
	}, e.mulVec2 = function(e, t) {
		return m.neo(e.c * t.x - e.s * t.y, e.s * t.x + e.c * t.y);
	}, e.mulSub = function(e, t, n) {
		var r = e.c * (t.x - n.x) - e.s * (t.y - n.y), i = e.s * (t.x - n.x) + e.c * (t.y - n.y);
		return m.neo(r, i);
	}, e.mulT = function(t, n) {
		if ("c" in n && "s" in n) {
			var r = e.identity();
			return r.s = t.c * n.s - t.s * n.c, r.c = t.c * n.c + t.s * n.s, r;
		}
		if ("x" in n && "y" in n) return m.neo(t.c * n.x + t.s * n.y, -t.s * n.x + t.c * n.y);
	}, e.mulTRot = function(t, n) {
		var r = e.identity();
		return r.s = t.c * n.s - t.s * n.c, r.c = t.c * n.c + t.s * n.s, r;
	}, e.mulTVec2 = function(e, t) {
		return m.neo(e.c * t.x + e.s * t.y, -e.s * t.x + e.c * t.y);
	}, e;
})(), je = Math.atan2, Me = Math.PI, Ne = j(0, 0), Pe = (function() {
	function e() {
		this.localCenter = m.zero(), this.c = m.zero(), this.a = 0, this.alpha0 = 0, this.c0 = m.zero(), this.a0 = 0;
	}
	return e.prototype.recycle = function() {
		P(this.localCenter), P(this.c), this.a = 0, this.alpha0 = 0, P(this.c0), this.a0 = 0;
	}, e.prototype.setTransform = function(e) {
		B(Ne, e, this.localCenter), N(this.c, Ne), N(this.c0, Ne), this.a = this.a0 = je(e.q.s, e.q.c);
	}, e.prototype.setLocalCenter = function(e, t) {
		N(this.localCenter, e), B(Ne, t, this.localCenter), N(this.c, Ne), N(this.c0, Ne);
	}, e.prototype.getTransform = function(e, t) {
		t === void 0 && (t = 0), ye(e.q, (1 - t) * this.a0 + t * this.a), L(e.p, 1 - t, this.c0, t, this.c), se(e.p, be(Ne, e.q, this.localCenter));
	}, e.prototype.advance = function(e) {
		var t = (e - this.alpha0) / (1 - this.alpha0);
		L(this.c0, t, this.c, 1 - t, this.c0), this.a0 = t * this.a + (1 - t) * this.a0, this.alpha0 = e;
	}, e.prototype.forward = function() {
		this.a0 = this.a, N(this.c0, this.c);
	}, e.prototype.normalize = function() {
		var e = s(this.a0, -Me, +Me);
		this.a -= this.a0 - e, this.a0 = e;
	}, e.prototype.isValid = function() {
		return Number.isFinite(this.localCenter.x) && Number.isFinite(this.localCenter.y) && Number.isFinite(this.c0.x) && Number.isFinite(this.c0.y) && Number.isFinite(this.c.x) && Number.isFinite(this.c.y) && Number.isFinite(this.a0) && Number.isFinite(this.a) && Number.isFinite(this.alpha0);
	}, e.prototype.set = function(e) {
		N(this.localCenter, e.localCenter), N(this.c, e.c), this.a = e.a, this.alpha0 = e.alpha0, N(this.c0, e.c0), this.a0 = e.a0;
	}, e;
})(), Fe = (function() {
	function e(t, n) {
		if (!(this instanceof e)) return new e(t, n);
		this.p = m.zero(), this.q = V.identity(), t !== void 0 && this.p.setVec2(t), n !== void 0 && this.q.setAngle(n);
	}
	return e.clone = function(t) {
		var n = Object.create(e.prototype);
		return n.p = m.clone(t.p), n.q = V.clone(t.q), n;
	}, e.neo = function(t, n) {
		var r = Object.create(e.prototype);
		return r.p = m.clone(t), r.q = V.clone(n), r;
	}, e.identity = function() {
		var t = Object.create(e.prototype);
		return t.p = m.zero(), t.q = V.identity(), t;
	}, e.prototype.setIdentity = function() {
		this.p.setZero(), this.q.setIdentity();
	}, e.prototype.set = function(e, t) {
		t === void 0 ? (this.p.set(e.p), this.q.set(e.q)) : (this.p.set(e), this.q.set(t));
	}, e.prototype.setNum = function(e, t) {
		this.p.setVec2(e), this.q.setAngle(t);
	}, e.prototype.setTransform = function(e) {
		this.p.setVec2(e.p), this.q.setRot(e.q);
	}, e.isValid = function(e) {
		return e != null && m.isValid(e.p) && V.isValid(e.q);
	}, e.assert = function(e) {}, e.mul = function(t, n) {
		if (Array.isArray(n)) {
			for (var r = [], i = 0; i < n.length; i++) r[i] = e.mul(t, n[i]);
			return r;
		}
		if ("x" in n && "y" in n) return e.mulVec2(t, n);
		if ("p" in n && "q" in n) return e.mulXf(t, n);
	}, e.mulAll = function(t, n) {
		for (var r = [], i = 0; i < n.length; i++) r[i] = e.mul(t, n[i]);
		return r;
	}, e.mulFn = function(t) {
		return function(n) {
			return e.mul(t, n);
		};
	}, e.mulVec2 = function(e, t) {
		var n = e.q.c * t.x - e.q.s * t.y + e.p.x, r = e.q.s * t.x + e.q.c * t.y + e.p.y;
		return m.neo(n, r);
	}, e.mulXf = function(t, n) {
		var r = e.identity();
		return r.q = V.mulRot(t.q, n.q), r.p = m.add(V.mulVec2(t.q, n.p), t.p), r;
	}, e.mulT = function(t, n) {
		if ("x" in n && "y" in n) return e.mulTVec2(t, n);
		if ("p" in n && "q" in n) return e.mulTXf(t, n);
	}, e.mulTVec2 = function(e, t) {
		var n = t.x - e.p.x, r = t.y - e.p.y, i = e.q.c * n + e.q.s * r, a = -e.q.s * n + e.q.c * r;
		return m.neo(i, a);
	}, e.mulTXf = function(t, n) {
		var r = e.identity();
		return r.q.setRot(V.mulTRot(t.q, n.q)), r.p.setVec2(V.mulTVec2(t.q, m.sub(n.p, t.p))), r;
	}, e;
})(), Ie = /* @__PURE__ */ (function() {
	function e() {
		this.v = m.zero(), this.w = 0;
	}
	return e;
})(), Le = Math.sin, Re = Math.cos, ze = (function() {
	function e() {
		this.c = m.zero(), this.a = 0;
	}
	return e.prototype.getTransform = function(e, t) {
		return e.q.c = Re(this.a), e.q.s = Le(this.a), e.p.x = this.c.x - (e.q.c * t.x - e.q.s * t.y), e.p.y = this.c.y - (e.q.s * t.x + e.q.c * t.y), e;
	}, e;
})();
function Be(e, t, n, r) {
	return e.q.c = Re(r), e.q.s = Le(r), e.p.x = n.x - (e.q.c * t.x - e.q.s * t.y), e.p.y = n.y - (e.q.s * t.x + e.q.c * t.y), e;
}
var Ve = (function() {
	function e() {
		this.style = {}, this.appData = {};
	}
	return e.isValid = function(e) {
		return e != null && typeof e.m_type == "string" && typeof e.m_radius == "number";
	}, e;
})(), He = new _(), Ue = new _(), We = j(0, 0), Ge = {
	userData: null,
	friction: .2,
	restitution: 0,
	density: 0,
	isSensor: !1,
	filterGroupIndex: 0,
	filterCategoryBits: 1,
	filterMaskBits: 65535
}, Ke = /* @__PURE__ */ (function() {
	function e(e, t) {
		this.aabb = new _(), this.fixture = e, this.childIndex = t;
	}
	return e;
})(), qe = (function() {
	function e(e, t, n) {
		this.style = {}, this.appData = {}, t.shape ? (n = t, t = t.shape) : typeof n == "number" && (n = { density: n }), n = r(n, Ge), this.m_body = e, this.m_friction = n.friction, this.m_restitution = n.restitution, this.m_density = n.density, this.m_isSensor = n.isSensor, this.m_filterGroupIndex = n.filterGroupIndex, this.m_filterCategoryBits = n.filterCategoryBits, this.m_filterMaskBits = n.filterMaskBits, this.m_shape = t, this.m_next = null, this.m_proxies = [], this.m_proxyCount = 0;
		for (var i = this.m_shape.getChildCount(), a = 0; a < i; ++a) this.m_proxies[a] = new Ke(this, a);
		this.m_userData = n.userData, typeof n.style == "object" && n.style !== null && (this.style = n.style);
	}
	return e.prototype._reset = function() {
		var e = this.getBody(), t = e.m_world.m_broadPhase;
		this.destroyProxies(t), this.m_shape._reset && this.m_shape._reset();
		for (var n = this.m_shape.getChildCount(), r = 0; r < n; ++r) this.m_proxies[r] = new Ke(this, r);
		this.createProxies(t, e.m_xf), e.resetMassData();
	}, e.prototype._serialize = function() {
		return {
			friction: this.m_friction,
			restitution: this.m_restitution,
			density: this.m_density,
			isSensor: this.m_isSensor,
			filterGroupIndex: this.m_filterGroupIndex,
			filterCategoryBits: this.m_filterCategoryBits,
			filterMaskBits: this.m_filterMaskBits,
			shape: this.m_shape
		};
	}, e._deserialize = function(t, n, r) {
		var i = r(Ve, t.shape);
		return i && new e(n, i, t);
	}, e.prototype.getType = function() {
		return this.m_shape.m_type;
	}, e.prototype.getShape = function() {
		return this.m_shape;
	}, e.prototype.isSensor = function() {
		return this.m_isSensor;
	}, e.prototype.setSensor = function(e) {
		e != this.m_isSensor && (this.m_body.setAwake(!0), this.m_isSensor = e);
	}, e.prototype.getUserData = function() {
		return this.m_userData;
	}, e.prototype.setUserData = function(e) {
		this.m_userData = e;
	}, e.prototype.getBody = function() {
		return this.m_body;
	}, e.prototype.getNext = function() {
		return this.m_next;
	}, e.prototype.getDensity = function() {
		return this.m_density;
	}, e.prototype.setDensity = function(e) {
		this.m_density = e;
	}, e.prototype.getFriction = function() {
		return this.m_friction;
	}, e.prototype.setFriction = function(e) {
		this.m_friction = e;
	}, e.prototype.getRestitution = function() {
		return this.m_restitution;
	}, e.prototype.setRestitution = function(e) {
		this.m_restitution = e;
	}, e.prototype.testPoint = function(e) {
		return this.m_shape.testPoint(this.m_body.getTransform(), e);
	}, e.prototype.rayCast = function(e, t, n) {
		return this.m_shape.rayCast(e, t, this.m_body.getTransform(), n);
	}, e.prototype.getMassData = function(e) {
		this.m_shape.computeMass(e, this.m_density);
	}, e.prototype.getAABB = function(e) {
		return this.m_proxies[e].aabb;
	}, e.prototype.createProxies = function(e, t) {
		this.m_proxyCount = this.m_shape.getChildCount();
		for (var n = 0; n < this.m_proxyCount; ++n) {
			var r = this.m_proxies[n];
			this.m_shape.computeAABB(r.aabb, t, n), r.proxyId = e.createProxy(r.aabb, r);
		}
	}, e.prototype.destroyProxies = function(e) {
		for (var t = 0; t < this.m_proxyCount; ++t) {
			var n = this.m_proxies[t];
			e.destroyProxy(n.proxyId), n.proxyId = null;
		}
		this.m_proxyCount = 0;
	}, e.prototype.synchronize = function(e, t, n) {
		for (var r = 0; r < this.m_proxyCount; ++r) {
			var i = this.m_proxies[r];
			this.m_shape.computeAABB(He, t, i.childIndex), this.m_shape.computeAABB(Ue, n, i.childIndex), i.aabb.combine(He, Ue), F(We, n.p, t.p), e.moveProxy(i.proxyId, i.aabb, We);
		}
	}, e.prototype.setFilterData = function(e) {
		this.m_filterGroupIndex = e.groupIndex, this.m_filterCategoryBits = e.categoryBits, this.m_filterMaskBits = e.maskBits, this.refilter();
	}, e.prototype.getFilterGroupIndex = function() {
		return this.m_filterGroupIndex;
	}, e.prototype.setFilterGroupIndex = function(e) {
		this.m_filterGroupIndex = e, this.refilter();
	}, e.prototype.getFilterCategoryBits = function() {
		return this.m_filterCategoryBits;
	}, e.prototype.setFilterCategoryBits = function(e) {
		this.m_filterCategoryBits = e, this.refilter();
	}, e.prototype.getFilterMaskBits = function() {
		return this.m_filterMaskBits;
	}, e.prototype.setFilterMaskBits = function(e) {
		this.m_filterMaskBits = e, this.refilter();
	}, e.prototype.refilter = function() {
		if (this.m_body != null) {
			for (var e = this.m_body.getContactList(); e;) {
				var t = e.contact, n = t.getFixtureA(), r = t.getFixtureB();
				(n == this || r == this) && t.flagForFiltering(), e = e.next;
			}
			var i = this.m_body.getWorld();
			if (i != null) for (var a = i.m_broadPhase, o = 0; o < this.m_proxyCount; ++o) a.touchProxy(this.m_proxies[o].proxyId);
		}
	}, e.prototype.shouldCollide = function(e) {
		if (e.m_filterGroupIndex === this.m_filterGroupIndex && e.m_filterGroupIndex !== 0) return e.m_filterGroupIndex > 0;
		var t = (e.m_filterMaskBits & this.m_filterCategoryBits) !== 0, n = (e.m_filterCategoryBits & this.m_filterMaskBits) !== 0;
		return t && n;
	}, e;
})(), Je = "static", Ye = "kinematic", Xe = "dynamic", Ze = j(0, 0), Qe = j(0, 0), $e = j(0, 0), et = j(0, 0), tt = Ce(0, 0, 0), nt = {
	type: Je,
	position: m.zero(),
	angle: 0,
	linearVelocity: m.zero(),
	angularVelocity: 0,
	linearDamping: 0,
	angularDamping: 0,
	fixedRotation: !1,
	bullet: !1,
	gravityScale: 1,
	allowSleep: !0,
	awake: !0,
	active: !0,
	userData: null
}, H = (function() {
	function e(e, t) {
		this.style = {}, this.appData = {}, t = r(t, nt), this.m_world = e, this.m_awakeFlag = t.awake, this.m_autoSleepFlag = t.allowSleep, this.m_bulletFlag = t.bullet, this.m_fixedRotationFlag = t.fixedRotation, this.m_activeFlag = t.active, this.m_islandFlag = !1, this.m_toiFlag = !1, this.m_userData = t.userData, this.m_type = t.type, this.m_type == Xe ? (this.m_mass = 1, this.m_invMass = 1) : (this.m_mass = 0, this.m_invMass = 0), this.m_I = 0, this.m_invI = 0, this.m_xf = Fe.identity(), this.m_xf.p.setVec2(t.position), this.m_xf.q.setAngle(t.angle), this.m_sweep = new Pe(), this.m_sweep.setTransform(this.m_xf), this.c_velocity = new Ie(), this.c_position = new ze(), this.m_force = m.zero(), this.m_torque = 0, this.m_linearVelocity = m.clone(t.linearVelocity), this.m_angularVelocity = t.angularVelocity, this.m_linearDamping = t.linearDamping, this.m_angularDamping = t.angularDamping, this.m_gravityScale = t.gravityScale, this.m_sleepTime = 0, this.m_jointList = null, this.m_contactList = null, this.m_fixtureList = null, this.m_prev = null, this.m_next = null, this.m_destroyed = !1, typeof t.style == "object" && t.style !== null && (this.style = t.style);
	}
	return e.prototype._serialize = function() {
		for (var e = [], t = this.m_fixtureList; t; t = t.m_next) e.push(t);
		return {
			type: this.m_type,
			bullet: this.m_bulletFlag,
			fixedRotation: this.m_fixedRotationFlag,
			position: this.m_xf.p,
			angle: this.m_xf.q.getAngle(),
			linearVelocity: this.m_linearVelocity,
			angularVelocity: this.m_angularVelocity,
			fixtures: e
		};
	}, e._deserialize = function(t, n, r) {
		var i = new e(n, t);
		if (t.fixtures) for (var a = t.fixtures.length - 1; a >= 0; a--) {
			var o = r(qe, t.fixtures[a], i);
			i._addFixture(o);
		}
		return i;
	}, e.prototype.isWorldLocked = function() {
		return !!(this.m_world && this.m_world.isLocked());
	}, e.prototype.getWorld = function() {
		return this.m_world;
	}, e.prototype.getNext = function() {
		return this.m_next;
	}, e.prototype.setUserData = function(e) {
		this.m_userData = e;
	}, e.prototype.getUserData = function() {
		return this.m_userData;
	}, e.prototype.getFixtureList = function() {
		return this.m_fixtureList;
	}, e.prototype.getJointList = function() {
		return this.m_jointList;
	}, e.prototype.getContactList = function() {
		return this.m_contactList;
	}, e.prototype.isStatic = function() {
		return this.m_type == Je;
	}, e.prototype.isDynamic = function() {
		return this.m_type == Xe;
	}, e.prototype.isKinematic = function() {
		return this.m_type == Ye;
	}, e.prototype.setStatic = function() {
		return this.setType(Je), this;
	}, e.prototype.setDynamic = function() {
		return this.setType(Xe), this;
	}, e.prototype.setKinematic = function() {
		return this.setType(Ye), this;
	}, e.prototype.getType = function() {
		return this.m_type;
	}, e.prototype.setType = function(e) {
		if (this.isWorldLocked() != 1 && this.m_type != e) {
			this.m_type = e, this.resetMassData(), this.m_type == Je && (this.m_linearVelocity.setZero(), this.m_angularVelocity = 0, this.m_sweep.forward(), this.synchronizeFixtures()), this.setAwake(!0), this.m_force.setZero(), this.m_torque = 0;
			for (var t = this.m_contactList; t;) {
				var n = t;
				t = t.next, this.m_world.destroyContact(n.contact);
			}
			this.m_contactList = null;
			for (var r = this.m_world.m_broadPhase, i = this.m_fixtureList; i; i = i.m_next) for (var a = 0; a < i.m_proxyCount; ++a) r.touchProxy(i.m_proxies[a].proxyId);
		}
	}, e.prototype.isBullet = function() {
		return this.m_bulletFlag;
	}, e.prototype.setBullet = function(e) {
		this.m_bulletFlag = !!e;
	}, e.prototype.isSleepingAllowed = function() {
		return this.m_autoSleepFlag;
	}, e.prototype.setSleepingAllowed = function(e) {
		this.m_autoSleepFlag = !!e, this.m_autoSleepFlag == 0 && this.setAwake(!0);
	}, e.prototype.isAwake = function() {
		return this.m_awakeFlag;
	}, e.prototype.setAwake = function(e) {
		e ? (this.m_awakeFlag = !0, this.m_sleepTime = 0) : (this.m_awakeFlag = !1, this.m_sleepTime = 0, this.m_linearVelocity.setZero(), this.m_angularVelocity = 0, this.m_force.setZero(), this.m_torque = 0);
	}, e.prototype.isActive = function() {
		return this.m_activeFlag;
	}, e.prototype.setActive = function(e) {
		if (e != this.m_activeFlag) {
			if (this.m_activeFlag = !!e, this.m_activeFlag) {
				for (var t = this.m_world.m_broadPhase, n = this.m_fixtureList; n; n = n.m_next) n.createProxies(t, this.m_xf);
				this.m_world.m_newFixture = !0;
			} else {
				for (var t = this.m_world.m_broadPhase, n = this.m_fixtureList; n; n = n.m_next) n.destroyProxies(t);
				for (var r = this.m_contactList; r;) {
					var i = r;
					r = r.next, this.m_world.destroyContact(i.contact);
				}
				this.m_contactList = null;
			}
		}
	}, e.prototype.isFixedRotation = function() {
		return this.m_fixedRotationFlag;
	}, e.prototype.setFixedRotation = function(e) {
		this.m_fixedRotationFlag != e && (this.m_fixedRotationFlag = !!e, this.m_angularVelocity = 0, this.resetMassData());
	}, e.prototype.getTransform = function() {
		return this.m_xf;
	}, e.prototype.setTransform = function(e, t) {
		if (this.isWorldLocked() != 1) {
			typeof t == "number" ? this.m_xf.setNum(e, t) : this.m_xf.setTransform(e), this.m_sweep.setTransform(this.m_xf);
			for (var n = this.m_world.m_broadPhase, r = this.m_fixtureList; r; r = r.m_next) r.synchronize(n, this.m_xf, this.m_xf);
			this.setAwake(!0);
		}
	}, e.prototype.synchronizeTransform = function() {
		this.m_sweep.getTransform(this.m_xf, 1);
	}, e.prototype.synchronizeFixtures = function() {
		this.m_sweep.getTransform(tt, 0);
		for (var e = this.m_world.m_broadPhase, t = this.m_fixtureList; t; t = t.m_next) t.synchronize(e, tt, this.m_xf);
	}, e.prototype.advance = function(e) {
		this.m_sweep.advance(e), N(this.m_sweep.c, this.m_sweep.c0), this.m_sweep.a = this.m_sweep.a0, this.m_sweep.getTransform(this.m_xf, 1);
	}, e.prototype.getPosition = function() {
		return this.m_xf.p;
	}, e.prototype.setPosition = function(e) {
		this.setTransform(e, this.m_sweep.a);
	}, e.prototype.getAngle = function() {
		return this.m_sweep.a;
	}, e.prototype.setAngle = function(e) {
		this.setTransform(this.m_xf.p, e);
	}, e.prototype.getWorldCenter = function() {
		return this.m_sweep.c;
	}, e.prototype.getLocalCenter = function() {
		return this.m_sweep.localCenter;
	}, e.prototype.getLinearVelocity = function() {
		return this.m_linearVelocity;
	}, e.prototype.getLinearVelocityFromWorldPoint = function(e) {
		var t = m.sub(e, this.m_sweep.c);
		return m.add(this.m_linearVelocity, m.crossNumVec2(this.m_angularVelocity, t));
	}, e.prototype.getLinearVelocityFromLocalPoint = function(e) {
		return this.getLinearVelocityFromWorldPoint(this.getWorldPoint(e));
	}, e.prototype.setLinearVelocity = function(e) {
		this.m_type != Je && (m.dot(e, e) > 0 && this.setAwake(!0), this.m_linearVelocity.setVec2(e));
	}, e.prototype.getAngularVelocity = function() {
		return this.m_angularVelocity;
	}, e.prototype.setAngularVelocity = function(e) {
		this.m_type != Je && (e * e > 0 && this.setAwake(!0), this.m_angularVelocity = e);
	}, e.prototype.getLinearDamping = function() {
		return this.m_linearDamping;
	}, e.prototype.setLinearDamping = function(e) {
		this.m_linearDamping = e;
	}, e.prototype.getAngularDamping = function() {
		return this.m_angularDamping;
	}, e.prototype.setAngularDamping = function(e) {
		this.m_angularDamping = e;
	}, e.prototype.getGravityScale = function() {
		return this.m_gravityScale;
	}, e.prototype.setGravityScale = function(e) {
		this.m_gravityScale = e;
	}, e.prototype.getMass = function() {
		return this.m_mass;
	}, e.prototype.getInertia = function() {
		return this.m_I + this.m_mass * m.dot(this.m_sweep.localCenter, this.m_sweep.localCenter);
	}, e.prototype.getMassData = function(e) {
		e.mass = this.m_mass, e.I = this.getInertia(), N(e.center, this.m_sweep.localCenter);
	}, e.prototype.resetMassData = function() {
		if (this.m_mass = 0, this.m_invMass = 0, this.m_I = 0, this.m_invI = 0, P(this.m_sweep.localCenter), this.isStatic() || this.isKinematic()) N(this.m_sweep.c0, this.m_xf.p), N(this.m_sweep.c, this.m_xf.p), this.m_sweep.a0 = this.m_sweep.a;
		else {
			P(Qe);
			for (var e = this.m_fixtureList; e; e = e.m_next) if (e.m_density != 0) {
				var t = {
					mass: 0,
					center: j(0, 0),
					I: 0
				};
				e.getMassData(t), this.m_mass += t.mass, le(Qe, t.mass, t.center), this.m_I += t.I;
			}
			this.m_mass > 0 ? (this.m_invMass = 1 / this.m_mass, I(Qe, this.m_invMass, Qe)) : (this.m_mass = 1, this.m_invMass = 1), this.m_I > 0 && this.m_fixedRotationFlag == 0 ? (this.m_I -= this.m_mass * z(Qe, Qe), this.m_invI = 1 / this.m_I) : (this.m_I = 0, this.m_invI = 0), N(Ze, this.m_sweep.c), this.m_sweep.setLocalCenter(Qe, this.m_xf), F($e, this.m_sweep.c, Ze), he(et, this.m_angularVelocity, $e), ae(this.m_linearVelocity, et);
		}
	}, e.prototype.setMassData = function(e) {
		this.isWorldLocked() != 1 && this.m_type == Xe && (this.m_invMass = 0, this.m_I = 0, this.m_invI = 0, this.m_mass = e.mass, this.m_mass <= 0 && (this.m_mass = 1), this.m_invMass = 1 / this.m_mass, e.I > 0 && this.m_fixedRotationFlag == 0 && (this.m_I = e.I - this.m_mass * z(e.center, e.center), this.m_invI = 1 / this.m_I), N(Ze, this.m_sweep.c), this.m_sweep.setLocalCenter(e.center, this.m_xf), F($e, this.m_sweep.c, Ze), he(et, this.m_angularVelocity, $e), ae(this.m_linearVelocity, et));
	}, e.prototype.applyForce = function(e, t, n) {
		n === void 0 && (n = !0), this.m_type == Xe && (n && this.m_awakeFlag == 0 && this.setAwake(!0), this.m_awakeFlag && (this.m_force.add(e), this.m_torque += m.crossVec2Vec2(m.sub(t, this.m_sweep.c), e)));
	}, e.prototype.applyForceToCenter = function(e, t) {
		t === void 0 && (t = !0), this.m_type == Xe && (t && this.m_awakeFlag == 0 && this.setAwake(!0), this.m_awakeFlag && this.m_force.add(e));
	}, e.prototype.applyTorque = function(e, t) {
		t === void 0 && (t = !0), this.m_type == Xe && (t && this.m_awakeFlag == 0 && this.setAwake(!0), this.m_awakeFlag && (this.m_torque += e));
	}, e.prototype.applyLinearImpulse = function(e, t, n) {
		n === void 0 && (n = !0), this.m_type == Xe && (n && this.m_awakeFlag == 0 && this.setAwake(!0), this.m_awakeFlag && (this.m_linearVelocity.addMul(this.m_invMass, e), this.m_angularVelocity += this.m_invI * m.crossVec2Vec2(m.sub(t, this.m_sweep.c), e)));
	}, e.prototype.applyAngularImpulse = function(e, t) {
		t === void 0 && (t = !0), this.m_type == Xe && (t && this.m_awakeFlag == 0 && this.setAwake(!0), this.m_awakeFlag && (this.m_angularVelocity += this.m_invI * e));
	}, e.prototype.shouldCollide = function(e) {
		if (this.m_type != Xe && e.m_type != Xe) return !1;
		for (var t = this.m_jointList; t; t = t.next) if (t.other == e && t.joint.m_collideConnected == 0) return !1;
		return !0;
	}, e.prototype._addFixture = function(e) {
		if (this.isWorldLocked() == 1) return null;
		if (this.m_activeFlag) {
			var t = this.m_world.m_broadPhase;
			e.createProxies(t, this.m_xf);
		}
		return e.m_next = this.m_fixtureList, this.m_fixtureList = e, e.m_density > 0 && this.resetMassData(), this.m_world.m_newFixture = !0, e;
	}, e.prototype.createFixture = function(e, t) {
		if (this.isWorldLocked() == 1) return null;
		var n = new qe(this, e, t);
		return this._addFixture(n), this.m_world.publish("add-fixture", n), n;
	}, e.prototype.destroyFixture = function(e) {
		if (this.isWorldLocked() != 1) {
			if (this.m_fixtureList === e) this.m_fixtureList = e.m_next;
			else for (var t = this.m_fixtureList; t != null;) {
				if (t.m_next === e) {
					t.m_next = e.m_next;
					break;
				}
				t = t.m_next;
			}
			for (var n = this.m_contactList; n;) {
				var r = n.contact;
				n = n.next;
				var i = r.getFixtureA(), a = r.getFixtureB();
				(e == i || e == a) && this.m_world.destroyContact(r);
			}
			if (this.m_activeFlag) {
				var o = this.m_world.m_broadPhase;
				e.destroyProxies(o);
			}
			e.m_body = null, e.m_next = null, this.m_world.publish("remove-fixture", e), this.resetMassData();
		}
	}, e.prototype.getWorldPoint = function(e) {
		return Fe.mulVec2(this.m_xf, e);
	}, e.prototype.getWorldVector = function(e) {
		return V.mulVec2(this.m_xf.q, e);
	}, e.prototype.getLocalPoint = function(e) {
		return Fe.mulTVec2(this.m_xf, e);
	}, e.prototype.getLocalVector = function(e) {
		return V.mulTVec2(this.m_xf.q, e);
	}, e.STATIC = "static", e.KINEMATIC = "kinematic", e.DYNAMIC = "dynamic", e;
})(), rt = /* @__PURE__ */ (function() {
	function e() {
		this.other = null, this.joint = null, this.prev = null, this.next = null;
	}
	return e;
})(), it = (function() {
	function e(e, t, n) {
		this.m_type = "unknown-joint", this.m_prev = null, this.m_next = null, this.m_edgeA = new rt(), this.m_edgeB = new rt(), this.m_islandFlag = !1, this.style = {}, this.appData = {}, t = "bodyA" in e ? e.bodyA : t, n = "bodyB" in e ? e.bodyB : n, this.m_bodyA = t, this.m_bodyB = n, this.m_collideConnected = !!e.collideConnected, this.m_userData = e.userData, typeof e.style == "object" && e.style !== null && (this.style = e.style);
	}
	return e.prototype.isActive = function() {
		return this.m_bodyA.isActive() && this.m_bodyB.isActive();
	}, e.prototype.getType = function() {
		return this.m_type;
	}, e.prototype.getBodyA = function() {
		return this.m_bodyA;
	}, e.prototype.getBodyB = function() {
		return this.m_bodyB;
	}, e.prototype.getNext = function() {
		return this.m_next;
	}, e.prototype.getUserData = function() {
		return this.m_userData;
	}, e.prototype.setUserData = function(e) {
		this.m_userData = e;
	}, e.prototype.getCollideConnected = function() {
		return this.m_collideConnected;
	}, e.prototype.shiftOrigin = function(e) {}, e.prototype._resetAnchors = function(e) {
		return this._reset(e);
	}, e;
})(), U = {
	gjkCalls: 0,
	gjkIters: 0,
	gjkMaxIters: 0,
	toiTime: 0,
	toiMaxTime: 0,
	toiCalls: 0,
	toiIters: 0,
	toiMaxIters: 0,
	toiRootIters: 0,
	toiMaxRootIters: 0,
	toString: function(e) {
		e = typeof e == "string" ? e : "\n";
		var t = "";
		for (var n in this) typeof this[n] != "function" && typeof this[n] != "object" && (t += n + ": " + this[n] + e);
		return t;
	}
}, at = {
	now: function() {
		return Date.now();
	},
	diff: function(e) {
		return Date.now() - e;
	}
}, ot = Math.max, st = j(0, 0), ct = j(0, 0), lt = j(0, 0), ut = j(0, 0), dt = j(0, 0), ft = j(0, 0), pt = j(0, 0);
U.gjkCalls = 0, U.gjkIters = 0, U.gjkMaxIters = 0;
var mt = (function() {
	function e() {
		this.proxyA = new vt(), this.proxyB = new vt(), this.transformA = Fe.identity(), this.transformB = Fe.identity(), this.useRadii = !1;
	}
	return e.prototype.recycle = function() {
		this.proxyA.recycle(), this.proxyB.recycle(), this.transformA.setIdentity(), this.transformB.setIdentity(), this.useRadii = !1;
	}, e;
})(), ht = (function() {
	function e() {
		this.pointA = j(0, 0), this.pointB = j(0, 0), this.distance = 0, this.iterations = 0;
	}
	return e.prototype.recycle = function() {
		P(this.pointA), P(this.pointB), this.distance = 0, this.iterations = 0;
	}, e;
})(), gt = (function() {
	function e() {
		this.metric = 0, this.indexA = [], this.indexB = [], this.count = 0;
	}
	return e.prototype.recycle = function() {
		this.metric = 0, this.indexA.length = 0, this.indexB.length = 0, this.count = 0;
	}, e;
})(), _t = function(e, t, n) {
	++U.gjkCalls;
	var r = n.proxyA, i = n.proxyB, o = n.transformA, s = n.transformB;
	St.recycle(), St.readCache(t, r, o, i, s);
	for (var c = St.m_v, l = b.maxDistanceIterations, u = [], d = [], f = 0, p = 0; p < l;) {
		f = St.m_count;
		for (var m = 0; m < f; ++m) u[m] = c[m].indexA, d[m] = c[m].indexB;
		if (St.solve(), St.m_count === 3) break;
		var h = St.getSearchDirection();
		if (ge(h) < a * a) break;
		var g = c[St.m_count];
		g.indexA = r.getSupport(xe(st, o.q, I(st, -1, h))), B(g.wA, o, r.getVertex(g.indexA)), g.indexB = i.getSupport(xe(st, s.q, h)), B(g.wB, s, i.getVertex(g.indexB)), F(g.w, g.wB, g.wA), ++p, ++U.gjkIters;
		for (var _ = !1, m = 0; m < f; ++m) if (g.indexA === u[m] && g.indexB === d[m]) {
			_ = !0;
			break;
		}
		if (_) break;
		++St.m_count;
	}
	if (U.gjkMaxIters = ot(U.gjkMaxIters, p), St.getWitnessPoints(e.pointA, e.pointB), e.distance = _e(e.pointA, e.pointB), e.iterations = p, St.writeCache(t), n.useRadii) {
		var v = r.m_radius, y = i.m_radius;
		if (e.distance > v + y && e.distance > a) e.distance -= v + y, F(ct, e.pointB, e.pointA), pe(ct), le(e.pointA, v, ct), ue(e.pointB, y, ct);
		else {
			var x = F(st, e.pointA, e.pointB);
			N(e.pointA, x), N(e.pointB, x), e.distance = 0;
		}
	}
}, vt = (function() {
	function e() {
		this.m_vertices = [], this.m_count = 0, this.m_radius = 0;
	}
	return e.prototype.recycle = function() {
		this.m_vertices.length = 0, this.m_count = 0, this.m_radius = 0;
	}, e.prototype.getVertexCount = function() {
		return this.m_count;
	}, e.prototype.getVertex = function(e) {
		return this.m_vertices[e];
	}, e.prototype.getSupport = function(e) {
		for (var t = 0, n = -1e400, r = 0; r < this.m_count; ++r) {
			var i = z(this.m_vertices[r], e);
			i > n && (t = r, n = i);
		}
		return t;
	}, e.prototype.getSupportVertex = function(e) {
		return this.m_vertices[this.getSupport(e)];
	}, e.prototype.set = function(e, t) {
		e.computeDistanceProxy(this, t);
	}, e.prototype.setVertices = function(e, t, n) {
		this.m_vertices = e, this.m_count = t, this.m_radius = n;
	}, e;
})(), yt = (function() {
	function e() {
		this.wA = j(0, 0), this.indexA = 0, this.wB = j(0, 0), this.indexB = 0, this.w = j(0, 0), this.a = 0;
	}
	return e.prototype.recycle = function() {
		this.indexA = 0, this.indexB = 0, P(this.wA), P(this.wB), P(this.w), this.a = 0;
	}, e.prototype.set = function(e) {
		this.indexA = e.indexA, this.indexB = e.indexB, N(this.wA, e.wA), N(this.wB, e.wB), N(this.w, e.w), this.a = e.a;
	}, e;
})(), bt = j(0, 0), xt = j(0, 0), St = new ((function() {
	function e() {
		this.m_v1 = new yt(), this.m_v2 = new yt(), this.m_v3 = new yt(), this.m_v = [
			this.m_v1,
			this.m_v2,
			this.m_v3
		];
	}
	return e.prototype.recycle = function() {
		this.m_v1.recycle(), this.m_v2.recycle(), this.m_v3.recycle(), this.m_count = 0;
	}, e.prototype.toString = function() {
		return this.m_count === 3 ? [
			"+" + this.m_count,
			this.m_v1.a,
			this.m_v1.wA.x,
			this.m_v1.wA.y,
			this.m_v1.wB.x,
			this.m_v1.wB.y,
			this.m_v2.a,
			this.m_v2.wA.x,
			this.m_v2.wA.y,
			this.m_v2.wB.x,
			this.m_v2.wB.y,
			this.m_v3.a,
			this.m_v3.wA.x,
			this.m_v3.wA.y,
			this.m_v3.wB.x,
			this.m_v3.wB.y
		].toString() : this.m_count === 2 ? [
			"+" + this.m_count,
			this.m_v1.a,
			this.m_v1.wA.x,
			this.m_v1.wA.y,
			this.m_v1.wB.x,
			this.m_v1.wB.y,
			this.m_v2.a,
			this.m_v2.wA.x,
			this.m_v2.wA.y,
			this.m_v2.wB.x,
			this.m_v2.wB.y
		].toString() : this.m_count === 1 ? [
			"+" + this.m_count,
			this.m_v1.a,
			this.m_v1.wA.x,
			this.m_v1.wA.y,
			this.m_v1.wB.x,
			this.m_v1.wB.y
		].toString() : "+" + this.m_count;
	}, e.prototype.readCache = function(e, t, n, r, i) {
		this.m_count = e.count;
		for (var o = 0; o < this.m_count; ++o) {
			var s = this.m_v[o];
			s.indexA = e.indexA[o], s.indexB = e.indexB[o];
			var c = t.getVertex(s.indexA), l = r.getVertex(s.indexB);
			B(s.wA, n, c), B(s.wB, i, l), F(s.w, s.wB, s.wA), s.a = 0;
		}
		if (this.m_count > 1) {
			var u = e.metric, d = this.getMetric();
			(d < .5 * u || 2 * u < d || d < a) && (this.m_count = 0);
		}
		if (this.m_count === 0) {
			var s = this.m_v[0];
			s.indexA = 0, s.indexB = 0;
			var c = t.getVertex(0), l = r.getVertex(0);
			B(s.wA, n, c), B(s.wB, i, l), F(s.w, s.wB, s.wA), s.a = 1, this.m_count = 1;
		}
	}, e.prototype.writeCache = function(e) {
		e.metric = this.getMetric(), e.count = this.m_count;
		for (var t = 0; t < this.m_count; ++t) e.indexA[t] = this.m_v[t].indexA, e.indexB[t] = this.m_v[t].indexB;
	}, e.prototype.getSearchDirection = function() {
		var e = this.m_v1, t = this.m_v2;
		switch (this.m_count) {
			case 1: return M(bt, -e.w.x, -e.w.y);
			case 2: return F(lt, t.w, e.w), -R(lt, e.w) > 0 ? M(bt, -lt.y, lt.x) : M(bt, lt.y, -lt.x);
			default: return P(bt);
		}
	}, e.prototype.getClosestPoint = function() {
		var e = this.m_v1, t = this.m_v2;
		switch (this.m_count) {
			case 0: return P(xt);
			case 1: return N(xt, e.w);
			case 2: return L(xt, e.a, e.w, t.a, t.w);
			default: return P(xt);
		}
	}, e.prototype.getWitnessPoints = function(e, t) {
		var n = this.m_v1, r = this.m_v2, i = this.m_v3;
		switch (this.m_count) {
			case 0: break;
			case 1:
				N(e, n.wA), N(t, n.wB);
				break;
			case 2:
				L(e, n.a, n.wA, r.a, r.wA), L(t, n.a, n.wB, r.a, r.wB);
				break;
			case 3: de(e, n.a, n.wA, r.a, r.wA, i.a, i.wA), N(t, e);
		}
	}, e.prototype.getMetric = function() {
		switch (this.m_count) {
			case 0:
			case 1: return 0;
			case 2: return _e(this.m_v1.w, this.m_v2.w);
			case 3: return R(F(ft, this.m_v2.w, this.m_v1.w), F(pt, this.m_v3.w, this.m_v1.w));
			default: return 0;
		}
	}, e.prototype.solve = function() {
		switch (this.m_count) {
			case 1: break;
			case 2:
				this.solve2();
				break;
			case 3: this.solve3();
		}
	}, e.prototype.solve2 = function() {
		var e = this.m_v1.w, t = this.m_v2.w;
		F(lt, t, e);
		var n = -z(e, lt);
		if (n <= 0) this.m_v1.a = 1, this.m_count = 1;
		else {
			var r = z(t, lt);
			if (r <= 0) this.m_v2.a = 1, this.m_count = 1, this.m_v1.set(this.m_v2);
			else {
				var i = 1 / (r + n);
				this.m_v1.a = r * i, this.m_v2.a = n * i, this.m_count = 2;
			}
		}
	}, e.prototype.solve3 = function() {
		var e = this.m_v1.w, t = this.m_v2.w, n = this.m_v3.w;
		F(lt, t, e);
		var r = z(e, lt), i = z(t, lt), a = -r;
		F(ut, n, e);
		var o = z(e, ut), s = z(n, ut), c = -o;
		F(dt, n, t);
		var l = z(t, dt), u = z(n, dt), d = -l, f = R(lt, ut), p = f * R(t, n), m = f * R(n, e), h = f * R(e, t);
		if (a <= 0 && c <= 0) this.m_v1.a = 1, this.m_count = 1;
		else if (i > 0 && a > 0 && h <= 0) {
			var g = 1 / (i + a);
			this.m_v1.a = i * g, this.m_v2.a = a * g, this.m_count = 2;
		} else if (s > 0 && c > 0 && m <= 0) {
			var _ = 1 / (s + c);
			this.m_v1.a = s * _, this.m_v3.a = c * _, this.m_count = 2, this.m_v2.set(this.m_v3);
		} else if (i <= 0 && d <= 0) this.m_v2.a = 1, this.m_count = 1, this.m_v1.set(this.m_v2);
		else if (s <= 0 && u <= 0) this.m_v3.a = 1, this.m_count = 1, this.m_v1.set(this.m_v3);
		else if (u > 0 && d > 0 && p <= 0) {
			var v = 1 / (u + d);
			this.m_v2.a = u * v, this.m_v3.a = d * v, this.m_count = 2, this.m_v1.set(this.m_v3);
		} else {
			var y = 1 / (p + m + h);
			this.m_v1.a = p * y, this.m_v2.a = m * y, this.m_v3.a = h * y, this.m_count = 3;
		}
	}, e;
})())(), Ct = new mt(), wt = new gt(), Tt = new ht(), Et = function(e, t, n, r, i, o) {
	return Ct.recycle(), Ct.proxyA.set(e, t), Ct.proxyB.set(n, r), we(Ct.transformA, i), we(Ct.transformB, o), Ct.useRadii = !0, Tt.recycle(), wt.recycle(), _t(Tt, wt, Ct), Tt.distance < 10 * a;
};
_t.testOverlap = Et, _t.Input = mt, _t.Output = ht, _t.Proxy = vt, _t.Cache = gt, (function() {
	function e() {
		this.proxyA = new vt(), this.proxyB = new vt(), this.transformA = Fe.identity(), this.transformB = Fe.identity(), this.translationB = m.zero();
	}
	return e.prototype.recycle = function() {
		this.proxyA.recycle(), this.proxyB.recycle(), this.transformA.setIdentity(), this.transformB.setIdentity(), P(this.translationB);
	}, e;
})();
var Dt = Math.abs, Ot = Math.max, kt = (function() {
	function e() {
		this.proxyA = new vt(), this.proxyB = new vt(), this.sweepA = new Pe(), this.sweepB = new Pe();
	}
	return e.prototype.recycle = function() {
		this.proxyA.recycle(), this.proxyB.recycle(), this.sweepA.recycle(), this.sweepB.recycle(), this.tMax = -1;
	}, e;
})(), At;
(function(e) {
	e[e.e_unset = -1] = "e_unset", e[e.e_unknown = 0] = "e_unknown", e[e.e_failed = 1] = "e_failed", e[e.e_overlapped = 2] = "e_overlapped", e[e.e_touching = 3] = "e_touching", e[e.e_separated = 4] = "e_separated";
})(At ||= {});
var jt = (function() {
	function e() {
		this.state = At.e_unset, this.t = -1;
	}
	return e.prototype.recycle = function() {
		this.state = At.e_unset, this.t = -1;
	}, e;
})();
U.toiTime = 0, U.toiMaxTime = 0, U.toiCalls = 0, U.toiIters = 0, U.toiMaxIters = 0, U.toiRootIters = 0, U.toiMaxRootIters = 0;
var Mt = new mt(), Nt = new ht(), Pt = new gt(), Ft = Ce(0, 0, 0), It = Ce(0, 0, 0), Lt = j(0, 0), Rt = j(0, 0), zt = j(0, 0), Bt = j(0, 0), Vt = j(0, 0), Ht = j(0, 0), Ut = j(0, 0), Wt = j(0, 0), Gt = function(e, t) {
	var n = at.now();
	++U.toiCalls, e.state = At.e_unknown, e.t = t.tMax;
	var r = t.proxyA, i = t.proxyB, a = t.sweepA, o = t.sweepB;
	if (a.normalize(), o.normalize(), !a.isValid() || !o.isValid()) e.state = At.e_failed;
	else {
		var s = t.tMax, c = r.m_radius + i.m_radius, l = Ot(b.linearSlop, c - 3 * b.linearSlop), u = .25 * b.linearSlop, d = 0, f = b.maxTOIIterations, p = 0;
		for (Pt.recycle(), Mt.proxyA.setVertices(r.m_vertices, r.m_count, r.m_radius), Mt.proxyB.setVertices(i.m_vertices, i.m_count, i.m_radius), Mt.useRadii = !1;;) {
			if (a.getTransform(Ft, d), o.getTransform(It, d), we(Mt.transformA, Ft), we(Mt.transformB, It), _t(Nt, Pt, Mt), Nt.distance <= 0) {
				e.state = At.e_overlapped, e.t = 0;
				break;
			}
			if (Nt.distance < l + u) {
				e.state = At.e_touching, e.t = d;
				break;
			}
			qt.initialize(Pt, r, a, i, o, d);
			for (var m = !1, h = s, g = 0;;) {
				var _ = qt.findMinSeparation(h);
				if (_ > l + u) {
					e.state = At.e_separated, e.t = s, m = !0;
					break;
				}
				if (_ > l - u) {
					d = h;
					break;
				}
				var v = qt.evaluate(d);
				if (v < l - u) {
					e.state = At.e_failed, e.t = d, m = !0;
					break;
				}
				if (v <= l + u) {
					e.state = At.e_touching, e.t = d, m = !0;
					break;
				}
				for (var y = 0, x = d, S = h;;) {
					var C = void 0;
					C = y & 1 ? x + (l - v) * (S - x) / (_ - v) : .5 * (x + S), ++y, ++U.toiRootIters;
					var w = qt.evaluate(C);
					if (Dt(w - l) < u) {
						h = C;
						break;
					}
					if (w > l ? (x = C, v = w) : (S = C, _ = w), y === 50) break;
				}
				if (U.toiMaxRootIters = Ot(U.toiMaxRootIters, y), ++g, g === b.maxPolygonVertices) break;
			}
			if (++p, ++U.toiIters, m) break;
			if (p === f) {
				e.state = At.e_failed, e.t = d;
				break;
			}
		}
		U.toiMaxIters = Ot(U.toiMaxIters, p);
		var T = at.diff(n);
		U.toiMaxTime = Ot(U.toiMaxTime, T), U.toiTime += T, qt.recycle();
	}
}, Kt;
(function(e) {
	e[e.e_unset = -1] = "e_unset", e[e.e_points = 1] = "e_points", e[e.e_faceA = 2] = "e_faceA", e[e.e_faceB = 3] = "e_faceB";
})(Kt ||= {});
var qt = new ((function() {
	function e() {
		this.m_proxyA = null, this.m_proxyB = null, this.m_sweepA = null, this.m_sweepB = null, this.m_type = Kt.e_unset, this.m_localPoint = j(0, 0), this.m_axis = j(0, 0), this.indexA = -1, this.indexB = -1;
	}
	return e.prototype.recycle = function() {
		this.m_proxyA = null, this.m_proxyB = null, this.m_sweepA = null, this.m_sweepB = null, this.m_type = Kt.e_unset, P(this.m_localPoint), P(this.m_axis), this.indexA = -1, this.indexB = -1;
	}, e.prototype.initialize = function(e, t, n, r, i, a) {
		var o = e.count;
		if (this.m_proxyA = t, this.m_proxyB = r, this.m_sweepA = n, this.m_sweepB = i, this.m_sweepA.getTransform(Ft, a), this.m_sweepB.getTransform(It, a), o === 1) {
			this.m_type = Kt.e_points;
			var s = this.m_proxyA.getVertex(e.indexA[0]), c = this.m_proxyB.getVertex(e.indexB[0]);
			B(Rt, Ft, s), B(zt, It, c), F(this.m_axis, zt, Rt);
			var l = fe(this.m_axis);
			return l;
		}
		if (e.indexA[0] === e.indexA[1]) {
			this.m_type = Kt.e_faceB;
			var u = r.getVertex(e.indexB[0]), d = r.getVertex(e.indexB[1]);
			me(this.m_axis, F(Lt, d, u), 1), pe(this.m_axis), be(Bt, It.q, this.m_axis), L(this.m_localPoint, .5, u, .5, d), B(zt, It, this.m_localPoint);
			var f = t.getVertex(e.indexA[0]), l = z(Fe.mulVec2(Ft, f), Bt) - z(zt, Bt);
			return l < 0 && (ie(this.m_axis), l = -l), l;
		}
		this.m_type = Kt.e_faceA;
		var p = this.m_proxyA.getVertex(e.indexA[0]), m = this.m_proxyA.getVertex(e.indexA[1]);
		me(this.m_axis, F(Lt, m, p), 1), pe(this.m_axis), be(Bt, Ft.q, this.m_axis), L(this.m_localPoint, .5, p, .5, m), B(Rt, Ft, this.m_localPoint), B(zt, It, this.m_proxyB.getVertex(e.indexB[0]));
		var l = z(zt, Bt) - z(Rt, Bt);
		return l < 0 && (ie(this.m_axis), l = -l), l;
	}, e.prototype.compute = function(e, t) {
		switch (this.m_sweepA.getTransform(Ft, t), this.m_sweepB.getTransform(It, t), this.m_type) {
			case Kt.e_points:
				e && (xe(Vt, Ft.q, this.m_axis), xe(Ht, It.q, I(Lt, -1, this.m_axis)), this.indexA = this.m_proxyA.getSupport(Vt), this.indexB = this.m_proxyB.getSupport(Ht)), N(Ut, this.m_proxyA.getVertex(this.indexA)), N(Wt, this.m_proxyB.getVertex(this.indexB)), B(Rt, Ft, Ut), B(zt, It, Wt);
				var n = z(zt, this.m_axis) - z(Rt, this.m_axis);
				return n;
			case Kt.e_faceA:
				be(Bt, Ft.q, this.m_axis), B(Rt, Ft, this.m_localPoint), e && (xe(Ht, It.q, I(Lt, -1, Bt)), this.indexA = -1, this.indexB = this.m_proxyB.getSupport(Ht)), N(Wt, this.m_proxyB.getVertex(this.indexB)), B(zt, It, Wt);
				var n = z(zt, Bt) - z(Rt, Bt);
				return n;
			case Kt.e_faceB:
				be(Bt, It.q, this.m_axis), B(zt, It, this.m_localPoint), e && (xe(Vt, Ft.q, I(Lt, -1, Bt)), this.indexB = -1, this.indexA = this.m_proxyA.getSupport(Vt)), N(Ut, this.m_proxyA.getVertex(this.indexA)), B(Rt, Ft, Ut);
				var n = z(Rt, Bt) - z(zt, Bt);
				return n;
			default: return e && (this.indexA = -1, this.indexB = -1), 0;
		}
	}, e.prototype.findMinSeparation = function(e) {
		return this.compute(!0, e);
	}, e.prototype.evaluate = function(e) {
		return this.compute(!1, e);
	}, e;
})())();
Gt.Input = kt, Gt.Output = jt;
var Jt = Math.abs, Yt = Math.sqrt, Xt = Math.min, Zt = (function() {
	function e() {
		this.dt = 0, this.inv_dt = 0, this.velocityIterations = 0, this.positionIterations = 0, this.warmStarting = !1, this.blockSolve = !0, this.inv_dt0 = 0, this.dtRatio = 1;
	}
	return e.prototype.reset = function(e) {
		this.dt > 0 && (this.inv_dt0 = this.inv_dt), this.dt = e, this.inv_dt = e == 0 ? 0 : 1 / e, this.dtRatio = e * this.inv_dt0;
	}, e;
})(), Qt = new Zt(), $t = j(0, 0), en = j(0, 0), tn = j(0, 0), nn = new kt(), rn = new jt(), an = new Pe(), on = new Pe(), sn = new Pe(), cn = (function() {
	function e(e) {
		this.contact = e, this.normals = [], this.tangents = [];
	}
	return e.prototype.recycle = function() {
		this.normals.length = 0, this.tangents.length = 0;
	}, Object.defineProperty(e.prototype, "normalImpulses", {
		get: function() {
			var e = this.contact, t = this.normals;
			t.length = 0;
			for (var n = 0; n < e.v_points.length; ++n) t.push(e.v_points[n].normalImpulse);
			return t;
		},
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e.prototype, "tangentImpulses", {
		get: function() {
			var e = this.contact, t = this.tangents;
			t.length = 0;
			for (var n = 0; n < e.v_points.length; ++n) t.push(e.v_points[n].tangentImpulse);
			return t;
		},
		enumerable: !1,
		configurable: !0
	}), e;
})(), ln = (function() {
	function e(e) {
		this.m_world = e, this.m_stack = [], this.m_bodies = [], this.m_contacts = [], this.m_joints = [];
	}
	return e.prototype.clear = function() {
		this.m_stack.length = 0, this.m_bodies.length = 0, this.m_contacts.length = 0, this.m_joints.length = 0;
	}, e.prototype.addBody = function(e) {
		this.m_bodies.push(e);
	}, e.prototype.addContact = function(e) {
		this.m_contacts.push(e);
	}, e.prototype.addJoint = function(e) {
		this.m_joints.push(e);
	}, e.prototype.solveWorld = function(e) {
		for (var t = this.m_world, n = t.m_bodyList; n; n = n.m_next) n.m_islandFlag = !1;
		for (var r = t.m_contactList; r; r = r.m_next) r.m_islandFlag = !1;
		for (var i = t.m_jointList; i; i = i.m_next) i.m_islandFlag = !1;
		for (var a = this.m_stack, o = t.m_bodyList; o; o = o.m_next) if (!o.m_islandFlag && o.isAwake() != 0 && o.isActive() != 0 && !o.isStatic()) {
			for (this.clear(), a.push(o), o.m_islandFlag = !0; a.length > 0;) {
				var n = a.pop();
				if (this.addBody(n), n.m_awakeFlag = !0, !n.isStatic()) {
					for (var s = n.m_contactList; s; s = s.next) {
						var c = s.contact;
						if (!c.m_islandFlag && c.isEnabled() != 0 && c.isTouching() != 0) {
							var l = c.m_fixtureA.m_isSensor, u = c.m_fixtureB.m_isSensor;
							if (!(l || u)) {
								this.addContact(c), c.m_islandFlag = !0;
								var d = s.other;
								d.m_islandFlag ||= (a.push(d), !0);
							}
						}
					}
					for (var f = n.m_jointList; f; f = f.next) if (f.joint.m_islandFlag != 1) {
						var d = f.other;
						d.isActive() != 0 && (this.addJoint(f.joint), f.joint.m_islandFlag = !0, d.m_islandFlag ||= (a.push(d), !0));
					}
				}
			}
			this.solveIsland(e);
			for (var p = 0; p < this.m_bodies.length; ++p) {
				var n = this.m_bodies[p];
				n.isStatic() && (n.m_islandFlag = !1);
			}
		}
	}, e.prototype.solveIsland = function(e) {
		for (var t = this.m_world, n = t.m_gravity, r = t.m_allowSleep, i = e.dt, a = 0; a < this.m_bodies.length; ++a) {
			var o = this.m_bodies[a];
			N($t, o.m_sweep.c);
			var s = o.m_sweep.a;
			N(en, o.m_linearVelocity);
			var c = o.m_angularVelocity;
			N(o.m_sweep.c0, o.m_sweep.c), o.m_sweep.a0 = o.m_sweep.a, o.isDynamic() && (le(en, i * o.m_gravityScale, n), le(en, i * o.m_invMass, o.m_force), c += i * o.m_invI * o.m_torque, I(en, 1 / (1 + i * o.m_linearDamping), en), c *= 1 / (1 + i * o.m_angularDamping)), N(o.c_position.c, $t), o.c_position.a = s, N(o.c_velocity.v, en), o.c_velocity.w = c;
		}
		for (var a = 0; a < this.m_contacts.length; ++a) {
			var l = this.m_contacts[a];
			l.initConstraint(e);
		}
		for (var a = 0; a < this.m_contacts.length; ++a) {
			var l = this.m_contacts[a];
			l.initVelocityConstraint(e);
		}
		if (e.warmStarting) for (var a = 0; a < this.m_contacts.length; ++a) {
			var l = this.m_contacts[a];
			l.warmStartConstraint(e);
		}
		for (var a = 0; a < this.m_joints.length; ++a) {
			var u = this.m_joints[a];
			u.initVelocityConstraints(e);
		}
		for (var a = 0; a < e.velocityIterations; ++a) {
			for (var d = 0; d < this.m_joints.length; ++d) {
				var u = this.m_joints[d];
				u.solveVelocityConstraints(e);
			}
			for (var d = 0; d < this.m_contacts.length; ++d) {
				var l = this.m_contacts[d];
				l.solveVelocityConstraint(e);
			}
		}
		for (var a = 0; a < this.m_contacts.length; ++a) {
			var l = this.m_contacts[a];
			l.storeConstraintImpulses(e);
		}
		for (var a = 0; a < this.m_bodies.length; ++a) {
			var o = this.m_bodies[a];
			N($t, o.c_position.c);
			var s = o.c_position.a;
			N(en, o.c_velocity.v);
			var c = o.c_velocity.w;
			I(tn, i, en);
			var f = ge(tn);
			if (f > b.maxTranslationSquared) {
				var p = b.maxTranslation / Yt(f);
				ce(en, p);
			}
			var m = i * c;
			if (m * m > b.maxRotationSquared) {
				var p = b.maxRotation / Jt(m);
				c *= p;
			}
			le($t, i, en), s += i * c, N(o.c_position.c, $t), o.c_position.a = s, N(o.c_velocity.v, en), o.c_velocity.w = c;
		}
		for (var h = !1, a = 0; a < e.positionIterations; ++a) {
			for (var g = 0, d = 0; d < this.m_contacts.length; ++d) {
				var l = this.m_contacts[d], _ = l.solvePositionConstraint(e);
				g = Xt(g, _);
			}
			for (var v = g >= -3 * b.linearSlop, y = !0, d = 0; d < this.m_joints.length; ++d) {
				var u = this.m_joints[d], x = u.solvePositionConstraints(e);
				y &&= x;
			}
			if (v && y) {
				h = !0;
				break;
			}
		}
		for (var a = 0; a < this.m_bodies.length; ++a) {
			var o = this.m_bodies[a];
			N(o.m_sweep.c, o.c_position.c), o.m_sweep.a = o.c_position.a, N(o.m_linearVelocity, o.c_velocity.v), o.m_angularVelocity = o.c_velocity.w, o.synchronizeTransform();
		}
		if (this.postSolveIsland(), r) {
			for (var S = 1e400, C = b.linearSleepToleranceSqr, w = b.angularSleepToleranceSqr, a = 0; a < this.m_bodies.length; ++a) {
				var o = this.m_bodies[a];
				o.isStatic() || (o.m_autoSleepFlag == 0 || o.m_angularVelocity * o.m_angularVelocity > w || ge(o.m_linearVelocity) > C ? (o.m_sleepTime = 0, S = 0) : (o.m_sleepTime += i, S = Xt(S, o.m_sleepTime)));
			}
			if (S >= b.timeToSleep && h) for (var a = 0; a < this.m_bodies.length; ++a) {
				var o = this.m_bodies[a];
				o.setAwake(!1);
			}
		}
	}, e.prototype.solveWorldTOI = function(e) {
		var t = this.m_world;
		if (t.m_stepComplete) {
			for (var n = t.m_bodyList; n; n = n.m_next) n.m_islandFlag = !1, n.m_sweep.alpha0 = 0;
			for (var r = t.m_contactList; r; r = r.m_next) r.m_toiFlag = !1, r.m_islandFlag = !1, r.m_toiCount = 0, r.m_toi = 1;
		}
		for (;;) {
			for (var i = null, o = 1, s = t.m_contactList; s; s = s.m_next) if (s.isEnabled() != 0 && !(s.m_toiCount > b.maxSubSteps)) {
				var c = 1;
				if (s.m_toiFlag) c = s.m_toi;
				else {
					var l = s.getFixtureA(), u = s.getFixtureB();
					if (l.isSensor() || u.isSensor()) continue;
					var d = l.getBody(), f = u.getBody(), p = d.isAwake() && !d.isStatic(), m = f.isAwake() && !f.isStatic();
					if (p == 0 && m == 0) continue;
					var h = d.isBullet() || !d.isDynamic(), g = f.isBullet() || !f.isDynamic();
					if (h == 0 && g == 0) continue;
					var _ = d.m_sweep.alpha0;
					d.m_sweep.alpha0 < f.m_sweep.alpha0 ? (_ = f.m_sweep.alpha0, d.m_sweep.advance(_)) : f.m_sweep.alpha0 < d.m_sweep.alpha0 && (_ = d.m_sweep.alpha0, f.m_sweep.advance(_));
					var v = s.getChildIndexA(), y = s.getChildIndexB();
					nn.proxyA.set(l.getShape(), v), nn.proxyB.set(u.getShape(), y), nn.sweepA.set(d.m_sweep), nn.sweepB.set(f.m_sweep), nn.tMax = 1, Gt(rn, nn);
					var x = rn.t;
					c = rn.state == At.e_touching ? Xt(_ + (1 - _) * x, 1) : 1, s.m_toi = c, s.m_toiFlag = !0;
				}
				c < o && (i = s, o = c);
			}
			if (i == null || 1 - 10 * a < o) {
				t.m_stepComplete = !0;
				break;
			}
			var S = i.getFixtureA(), C = i.getFixtureB(), w = S.getBody(), T = C.getBody();
			if (on.set(w.m_sweep), sn.set(T.m_sweep), w.advance(o), T.advance(o), i.update(t), i.m_toiFlag = !1, ++i.m_toiCount, i.isEnabled() == 0 || i.isTouching() == 0) i.setEnabled(!1), w.m_sweep.set(on), T.m_sweep.set(sn), w.synchronizeTransform(), T.synchronizeTransform();
			else {
				w.setAwake(!0), T.setAwake(!0), this.clear(), this.addBody(w), this.addBody(T), this.addContact(i), w.m_islandFlag = !0, T.m_islandFlag = !0, i.m_islandFlag = !0;
				for (var E = [w, T], D = 0; D < E.length; ++D) {
					var O = E[D];
					if (O.isDynamic()) for (var k = O.m_contactList; k; k = k.next) {
						var ee = k.contact;
						if (!ee.m_islandFlag) {
							var A = k.other;
							if (!A.isDynamic() || O.isBullet() || A.isBullet()) {
								var te = ee.m_fixtureA.m_isSensor, ne = ee.m_fixtureB.m_isSensor;
								te || ne || (an.set(A.m_sweep), A.m_islandFlag == 0 && A.advance(o), ee.update(t), ee.isEnabled() == 0 || ee.isTouching() == 0 ? (A.m_sweep.set(an), A.synchronizeTransform()) : (ee.m_islandFlag = !0, this.addContact(ee), A.m_islandFlag || (A.m_islandFlag = !0, A.isStatic() || A.setAwake(!0), this.addBody(A))));
							}
						}
					}
				}
				Qt.reset((1 - o) * e.dt), Qt.dtRatio = 1, Qt.positionIterations = 20, Qt.velocityIterations = e.velocityIterations, Qt.warmStarting = !1, this.solveIslandTOI(Qt, w, T);
				for (var D = 0; D < this.m_bodies.length; ++D) {
					var O = this.m_bodies[D];
					if (O.m_islandFlag = !1, O.isDynamic()) {
						O.synchronizeFixtures();
						for (var k = O.m_contactList; k; k = k.next) k.contact.m_toiFlag = !1, k.contact.m_islandFlag = !1;
					}
				}
				if (t.findNewContacts(), t.m_subStepping) {
					t.m_stepComplete = !1;
					break;
				}
			}
		}
	}, e.prototype.solveIslandTOI = function(e, t, n) {
		for (var r = 0; r < this.m_bodies.length; ++r) {
			var i = this.m_bodies[r];
			N(i.c_position.c, i.m_sweep.c), i.c_position.a = i.m_sweep.a, N(i.c_velocity.v, i.m_linearVelocity), i.c_velocity.w = i.m_angularVelocity;
		}
		for (var r = 0; r < this.m_contacts.length; ++r) {
			var a = this.m_contacts[r];
			a.initConstraint(e);
		}
		for (var r = 0; r < e.positionIterations; ++r) {
			for (var o = 0, s = 0; s < this.m_contacts.length; ++s) {
				var a = this.m_contacts[s], c = a.solvePositionConstraintTOI(e, t, n);
				o = Xt(o, c);
			}
			if (o >= -1.5 * b.linearSlop) break;
		}
		var r;
		N(t.m_sweep.c0, t.c_position.c), t.m_sweep.a0 = t.c_position.a, N(n.m_sweep.c0, n.c_position.c), n.m_sweep.a0 = n.c_position.a;
		for (var r = 0; r < this.m_contacts.length; ++r) {
			var a = this.m_contacts[r];
			a.initVelocityConstraint(e);
		}
		for (var r = 0; r < e.velocityIterations; ++r) for (var s = 0; s < this.m_contacts.length; ++s) {
			var a = this.m_contacts[s];
			a.solveVelocityConstraint(e);
		}
		for (var l = e.dt, r = 0; r < this.m_bodies.length; ++r) {
			var i = this.m_bodies[r];
			N($t, i.c_position.c);
			var u = i.c_position.a;
			N(en, i.c_velocity.v);
			var d = i.c_velocity.w;
			I(tn, l, en);
			var f = ge(tn);
			if (f > b.maxTranslationSquared) {
				var p = b.maxTranslation / Yt(f);
				ce(en, p);
			}
			var m = l * d;
			if (m * m > b.maxRotationSquared) {
				var p = b.maxRotation / Jt(m);
				d *= p;
			}
			le($t, l, en), u += l * d, N(i.c_position.c, $t), i.c_position.a = u, N(i.c_velocity.v, en), i.c_velocity.w = d, N(i.m_sweep.c, $t), i.m_sweep.a = u, N(i.m_linearVelocity, en), i.m_angularVelocity = d, i.synchronizeTransform();
		}
		this.postSolveIsland();
	}, e.prototype.postSolveIsland = function() {
		for (var e = 0; e < this.m_contacts.length; ++e) {
			var t = this.m_contacts[e];
			this.m_world.postSolve(t, t.m_impulse);
		}
	}, e;
})();
ln.TimeStep = Zt;
var un = (function() {
	function e(e, t, n, r) {
		typeof e == "object" && e ? (this.ex = m.clone(e), this.ey = m.clone(t)) : typeof e == "number" ? (this.ex = m.neo(e, n), this.ey = m.neo(t, r)) : (this.ex = m.zero(), this.ey = m.zero());
	}
	return e.prototype.toString = function() {
		return JSON.stringify(this);
	}, e.isValid = function(e) {
		return e != null && m.isValid(e.ex) && m.isValid(e.ey);
	}, e.assert = function(e) {}, e.prototype.set = function(e, t, n, r) {
		typeof e == "number" && typeof t == "number" && typeof n == "number" && typeof r == "number" ? (this.ex.setNum(e, n), this.ey.setNum(t, r)) : typeof e == "object" && typeof t == "object" ? (this.ex.setVec2(e), this.ey.setVec2(t)) : typeof e == "object" && (this.ex.setVec2(e.ex), this.ey.setVec2(e.ey));
	}, e.prototype.setIdentity = function() {
		this.ex.x = 1, this.ey.x = 0, this.ex.y = 0, this.ey.y = 1;
	}, e.prototype.setZero = function() {
		this.ex.x = 0, this.ey.x = 0, this.ex.y = 0, this.ey.y = 0;
	}, e.prototype.getInverse = function() {
		var t = this.ex.x, n = this.ey.x, r = this.ex.y, i = this.ey.y, a = t * i - n * r;
		a !== 0 && (a = 1 / a);
		var o = new e();
		return o.ex.x = a * i, o.ey.x = -a * n, o.ex.y = -a * r, o.ey.y = a * t, o;
	}, e.prototype.solve = function(e) {
		var t = this.ex.x, n = this.ey.x, r = this.ex.y, i = this.ey.y, a = t * i - n * r;
		a !== 0 && (a = 1 / a);
		var o = m.zero();
		return o.x = a * (i * e.x - n * e.y), o.y = a * (t * e.y - r * e.x), o;
	}, e.mul = function(t, n) {
		if (n && "x" in n && "y" in n) {
			var r = t.ex.x * n.x + t.ey.x * n.y, i = t.ex.y * n.x + t.ey.y * n.y;
			return m.neo(r, i);
		}
		if (n && "ex" in n && "ey" in n) return new e(t.ex.x * n.ex.x + t.ey.x * n.ex.y, t.ex.x * n.ey.x + t.ey.x * n.ey.y, t.ex.y * n.ex.x + t.ey.y * n.ex.y, t.ex.y * n.ey.x + t.ey.y * n.ey.y);
	}, e.mulVec2 = function(e, t) {
		var n = e.ex.x * t.x + e.ey.x * t.y, r = e.ex.y * t.x + e.ey.y * t.y;
		return m.neo(n, r);
	}, e.mulMat22 = function(t, n) {
		return new e(t.ex.x * n.ex.x + t.ey.x * n.ex.y, t.ex.x * n.ey.x + t.ey.x * n.ey.y, t.ex.y * n.ex.x + t.ey.y * n.ex.y, t.ex.y * n.ey.x + t.ey.y * n.ey.y);
	}, e.mulT = function(t, n) {
		if (n && "x" in n && "y" in n) return m.neo(m.dot(n, t.ex), m.dot(n, t.ey));
		if (n && "ex" in n && "ey" in n) return new e(m.neo(m.dot(t.ex, n.ex), m.dot(t.ey, n.ex)), m.neo(m.dot(t.ex, n.ey), m.dot(t.ey, n.ey)));
	}, e.mulTVec2 = function(e, t) {
		return m.neo(m.dot(t, e.ex), m.dot(t, e.ey));
	}, e.mulTMat22 = function(t, n) {
		return new e(m.neo(m.dot(t.ex, n.ex), m.dot(t.ey, n.ex)), m.neo(m.dot(t.ex, n.ey), m.dot(t.ey, n.ey)));
	}, e.abs = function(t) {
		return new e(m.abs(t.ex), m.abs(t.ey));
	}, e.add = function(t, n) {
		return new e(m.add(t.ex, n.ex), m.add(t.ey, n.ey));
	}, e;
})(), dn = Math.sqrt, fn = j(0, 0), pn = j(0, 0), mn = j(0, 0), hn = j(0, 0), gn = j(0, 0), _n = j(0, 0), vn = j(0, 0), yn = j(0, 0), W;
(function(e) {
	e[e.e_unset = -1] = "e_unset", e[e.e_circles = 0] = "e_circles", e[e.e_faceA = 1] = "e_faceA", e[e.e_faceB = 2] = "e_faceB";
})(W ||= {});
var G;
(function(e) {
	e[e.e_unset = -1] = "e_unset", e[e.e_vertex = 0] = "e_vertex", e[e.e_face = 1] = "e_face";
})(G ||= {});
var bn;
(function(e) {
	e[e.nullState = 0] = "nullState", e[e.addState = 1] = "addState", e[e.persistState = 2] = "persistState", e[e.removeState = 3] = "removeState";
})(bn ||= {});
var xn = (function() {
	function e() {
		this.v = j(0, 0), this.id = new wn();
	}
	return e.prototype.set = function(e) {
		N(this.v, e.v), this.id.set(e.id);
	}, e.prototype.recycle = function() {
		P(this.v), this.id.recycle();
	}, e;
})(), Sn = (function() {
	function e() {
		this.localNormal = j(0, 0), this.localPoint = j(0, 0), this.points = [new Cn(), new Cn()], this.pointCount = 0;
	}
	return e.prototype.set = function(e) {
		this.type = e.type, N(this.localNormal, e.localNormal), N(this.localPoint, e.localPoint), this.pointCount = e.pointCount, this.points[0].set(e.points[0]), this.points[1].set(e.points[1]);
	}, e.prototype.recycle = function() {
		this.type = W.e_unset, P(this.localNormal), P(this.localPoint), this.pointCount = 0, this.points[0].recycle(), this.points[1].recycle();
	}, e.prototype.getWorldManifold = function(e, t, n, r, i) {
		if (this.pointCount == 0) return e;
		e ||= new Tn(), e.pointCount = this.pointCount;
		var o = e.normal, s = e.points, c = e.separations;
		switch (this.type) {
			case W.e_circles:
				M(o, 1, 0);
				var l = this.points[0];
				B(fn, t, this.localPoint), B(pn, r, l.localPoint), F(_n, pn, fn);
				var u = ge(_n);
				u > a * a && I(o, 1 / dn(u), _n), L(hn, 1, fn, n, o), L(gn, 1, pn, -i, o), L(s[0], .5, hn, .5, gn), c[0] = z(F(mn, gn, hn), o);
				break;
			case W.e_faceA:
				be(o, t.q, this.localNormal), B(vn, t, this.localPoint);
				for (var d = 0; d < this.pointCount; ++d) {
					var l = this.points[d];
					B(yn, r, l.localPoint), L(hn, 1, yn, n - z(F(mn, yn, vn), o), o), L(gn, 1, yn, -i, o), L(s[d], .5, hn, .5, gn), c[d] = z(F(mn, gn, hn), o);
				}
				break;
			case W.e_faceB:
				be(o, r.q, this.localNormal), B(vn, r, this.localPoint);
				for (var d = 0; d < this.pointCount; ++d) {
					var l = this.points[d];
					B(yn, t, l.localPoint), L(gn, 1, yn, i - z(F(mn, yn, vn), o), o), L(hn, 1, yn, -n, o), L(s[d], .5, hn, .5, gn), c[d] = z(F(mn, hn, gn), o);
				}
				ie(o);
		}
		return e;
	}, e.clipSegmentToLine = Dn, e.ClipVertex = xn, e.getPointStates = En, e.PointState = bn, e;
})(), Cn = (function() {
	function e() {
		this.localPoint = j(0, 0), this.normalImpulse = 0, this.tangentImpulse = 0, this.id = new wn();
	}
	return e.prototype.set = function(e) {
		N(this.localPoint, e.localPoint), this.normalImpulse = e.normalImpulse, this.tangentImpulse = e.tangentImpulse, this.id.set(e.id);
	}, e.prototype.recycle = function() {
		P(this.localPoint), this.normalImpulse = 0, this.tangentImpulse = 0, this.id.recycle();
	}, e;
})(), wn = (function() {
	function e() {
		this.key = -1, this.indexA = -1, this.indexB = -1, this.typeA = G.e_unset, this.typeB = G.e_unset;
	}
	return e.prototype.setFeatures = function(e, t, n, r) {
		this.indexA = e, this.indexB = n, this.typeA = t, this.typeB = r, this.key = this.indexA + this.indexB * 256 + this.typeA * 65536 + this.typeB * 16777216;
	}, e.prototype.set = function(e) {
		this.indexA = e.indexA, this.indexB = e.indexB, this.typeA = e.typeA, this.typeB = e.typeB, this.key = this.indexA + this.indexB * 256 + this.typeA * 65536 + this.typeB * 16777216;
	}, e.prototype.swapFeatures = function() {
		var e = this.indexA, t = this.indexB, n = this.typeA, r = this.typeB;
		this.indexA = t, this.indexB = e, this.typeA = r, this.typeB = n, this.key = this.indexA + this.indexB * 256 + this.typeA * 65536 + this.typeB * 16777216;
	}, e.prototype.recycle = function() {
		this.indexA = 0, this.indexB = 0, this.typeA = G.e_unset, this.typeB = G.e_unset, this.key = -1;
	}, e;
})(), Tn = (function() {
	function e() {
		this.normal = j(0, 0), this.points = [j(0, 0), j(0, 0)], this.separations = [0, 0], this.pointCount = 0;
	}
	return e.prototype.recycle = function() {
		P(this.normal), P(this.points[0]), P(this.points[1]), this.separations[0] = 0, this.separations[1] = 0, this.pointCount = 0;
	}, e;
})();
function En(e, t, n, r) {
	for (var i = 0; i < n.pointCount; ++i) {
		var a = n.points[i].id;
		e[i] = bn.removeState;
		for (var o = 0; o < r.pointCount; ++o) if (r.points[o].id.key === a.key) {
			e[i] = bn.persistState;
			break;
		}
	}
	for (var i = 0; i < r.pointCount; ++i) {
		var a = r.points[i].id;
		t[i] = bn.addState;
		for (var o = 0; o < n.pointCount; ++o) if (n.points[o].id.key === a.key) {
			t[i] = bn.persistState;
			break;
		}
	}
}
function Dn(e, t, n, r, i) {
	var a = 0, o = z(n, t[0].v) - r, s = z(n, t[1].v) - r;
	if (o <= 0 && e[a++].set(t[0]), s <= 0 && e[a++].set(t[1]), o * s < 0) {
		var c = o / (o - s);
		L(e[a].v, 1 - c, t[0].v, c, t[1].v), e[a].id.setFeatures(i, G.e_vertex, t[0].id.indexB, G.e_face), ++a;
	}
	return a;
}
var On = Math.sqrt, kn = Math.max, An = Math.min, jn = new x({
	create: function() {
		return new lr();
	},
	release: function(e) {
		e.recycle();
	}
}), Mn = new Sn(), Nn = new Tn(), Pn = (function() {
	function e(e) {
		this.prev = null, this.next = null, this.other = null, this.contact = e;
	}
	return e.prototype.recycle = function() {
		this.prev = null, this.next = null, this.other = null;
	}, e;
})();
function Fn(e, t) {
	return On(e * t);
}
function In(e, t) {
	return e > t ? e : t;
}
var Ln = [], Rn = (function() {
	function e() {
		this.rA = j(0, 0), this.rB = j(0, 0), this.normalImpulse = 0, this.tangentImpulse = 0, this.normalMass = 0, this.tangentMass = 0, this.velocityBias = 0;
	}
	return e.prototype.recycle = function() {
		P(this.rA), P(this.rB), this.normalImpulse = 0, this.tangentImpulse = 0, this.normalMass = 0, this.tangentMass = 0, this.velocityBias = 0;
	}, e;
})(), zn = j(0, 0), Bn = j(0, 0), Vn = j(0, 0), Hn = j(0, 0), Un = j(0, 0), Wn = Ce(0, 0, 0), Gn = Ce(0, 0, 0), Kn = j(0, 0), qn = j(0, 0), Jn = j(0, 0), Yn = j(0, 0), Xn = j(0, 0), Zn = j(0, 0), K = j(0, 0), q = j(0, 0), Qn = j(0, 0), $n = j(0, 0), er = j(0, 0), tr = j(0, 0), nr = j(0, 0), rr = j(0, 0), ir = j(0, 0), ar = j(0, 0), or = j(0, 0), sr = j(0, 0), cr = j(0, 0), lr = (function() {
	function e() {
		this.m_nodeA = new Pn(this), this.m_nodeB = new Pn(this), this.m_fixtureA = null, this.m_fixtureB = null, this.m_indexA = -1, this.m_indexB = -1, this.m_evaluateFcn = null, this.m_manifold = new Sn(), this.m_prev = null, this.m_next = null, this.m_toi = 1, this.m_toiCount = 0, this.m_toiFlag = !1, this.m_friction = 0, this.m_restitution = 0, this.m_tangentSpeed = 0, this.m_enabledFlag = !0, this.m_islandFlag = !1, this.m_touchingFlag = !1, this.m_filterFlag = !1, this.m_bulletHitFlag = !1, this.m_impulse = new cn(this), this.v_points = [new Rn(), new Rn()], this.v_normal = j(0, 0), this.v_normalMass = new un(), this.v_K = new un(), this.v_pointCount = 0, this.v_tangentSpeed = 0, this.v_friction = 0, this.v_restitution = 0, this.v_invMassA = 0, this.v_invMassB = 0, this.v_invIA = 0, this.v_invIB = 0, this.p_localPoints = [j(0, 0), j(0, 0)], this.p_localNormal = j(0, 0), this.p_localPoint = j(0, 0), this.p_localCenterA = j(0, 0), this.p_localCenterB = j(0, 0), this.p_type = W.e_unset, this.p_radiusA = 0, this.p_radiusB = 0, this.p_pointCount = 0, this.p_invMassA = 0, this.p_invMassB = 0, this.p_invIA = 0, this.p_invIB = 0;
	}
	return e.prototype.initialize = function(e, t, n, r, i) {
		this.m_fixtureA = e, this.m_fixtureB = n, this.m_indexA = t, this.m_indexB = r, this.m_evaluateFcn = i, this.m_friction = Fn(this.m_fixtureA.m_friction, this.m_fixtureB.m_friction), this.m_restitution = In(this.m_fixtureA.m_restitution, this.m_fixtureB.m_restitution);
	}, e.prototype.recycle = function() {
		this.m_nodeA.recycle(), this.m_nodeB.recycle(), this.m_fixtureA = null, this.m_fixtureB = null, this.m_indexA = -1, this.m_indexB = -1, this.m_evaluateFcn = null, this.m_manifold.recycle(), this.m_prev = null, this.m_next = null, this.m_toi = 1, this.m_toiCount = 0, this.m_toiFlag = !1, this.m_friction = 0, this.m_restitution = 0, this.m_tangentSpeed = 0, this.m_enabledFlag = !0, this.m_islandFlag = !1, this.m_touchingFlag = !1, this.m_filterFlag = !1, this.m_bulletHitFlag = !1, this.m_impulse.recycle();
		for (var e = 0, t = this.v_points; e < t.length; e++) t[e].recycle();
		P(this.v_normal), this.v_normalMass.setZero(), this.v_K.setZero(), this.v_pointCount = 0, this.v_tangentSpeed = 0, this.v_friction = 0, this.v_restitution = 0, this.v_invMassA = 0, this.v_invMassB = 0, this.v_invIA = 0, this.v_invIB = 0;
		for (var n = 0, r = this.p_localPoints; n < r.length; n++) P(r[n]);
		P(this.p_localNormal), P(this.p_localPoint), P(this.p_localCenterA), P(this.p_localCenterB), this.p_type = W.e_unset, this.p_radiusA = 0, this.p_radiusB = 0, this.p_pointCount = 0, this.p_invMassA = 0, this.p_invMassB = 0, this.p_invIA = 0, this.p_invIB = 0;
	}, e.prototype.initConstraint = function(e) {
		var t = this.m_fixtureA, n = this.m_fixtureB;
		if (t !== null && n !== null) {
			var r = t.m_body, i = n.m_body;
			if (r !== null && i !== null) {
				var a = t.m_shape, o = n.m_shape;
				if (a !== null && o !== null) {
					var s = this.m_manifold, c = s.pointCount;
					this.v_invMassA = r.m_invMass, this.v_invMassB = i.m_invMass, this.v_invIA = r.m_invI, this.v_invIB = i.m_invI, this.v_friction = this.m_friction, this.v_restitution = this.m_restitution, this.v_tangentSpeed = this.m_tangentSpeed, this.v_pointCount = c, this.v_K.setZero(), this.v_normalMass.setZero(), this.p_invMassA = r.m_invMass, this.p_invMassB = i.m_invMass, this.p_invIA = r.m_invI, this.p_invIB = i.m_invI, N(this.p_localCenterA, r.m_sweep.localCenter), N(this.p_localCenterB, i.m_sweep.localCenter), this.p_radiusA = a.m_radius, this.p_radiusB = o.m_radius, this.p_type = s.type, N(this.p_localNormal, s.localNormal), N(this.p_localPoint, s.localPoint), this.p_pointCount = c;
					for (var l = 0; l < b.maxManifoldPoints; ++l) this.v_points[l].recycle(), P(this.p_localPoints[l]);
					for (var l = 0; l < c; ++l) {
						var u = s.points[l], d = this.v_points[l];
						e.warmStarting && (d.normalImpulse = e.dtRatio * u.normalImpulse, d.tangentImpulse = e.dtRatio * u.tangentImpulse), N(this.p_localPoints[l], u.localPoint);
					}
				}
			}
		}
	}, e.prototype.getManifold = function() {
		return this.m_manifold;
	}, e.prototype.getWorldManifold = function(e) {
		var t = this.m_fixtureA, n = this.m_fixtureB;
		if (t !== null && n !== null) {
			var r = t.m_body, i = n.m_body;
			if (r !== null && i !== null) {
				var a = t.m_shape, o = n.m_shape;
				if (a !== null && o !== null) return this.m_manifold.getWorldManifold(e, r.getTransform(), a.m_radius, i.getTransform(), o.m_radius);
			}
		}
	}, e.prototype.setEnabled = function(e) {
		this.m_enabledFlag = !!e;
	}, e.prototype.isEnabled = function() {
		return this.m_enabledFlag;
	}, e.prototype.isTouching = function() {
		return this.m_touchingFlag;
	}, e.prototype.getNext = function() {
		return this.m_next;
	}, e.prototype.getFixtureA = function() {
		return this.m_fixtureA;
	}, e.prototype.getFixtureB = function() {
		return this.m_fixtureB;
	}, e.prototype.getChildIndexA = function() {
		return this.m_indexA;
	}, e.prototype.getChildIndexB = function() {
		return this.m_indexB;
	}, e.prototype.flagForFiltering = function() {
		this.m_filterFlag = !0;
	}, e.prototype.setFriction = function(e) {
		this.m_friction = e;
	}, e.prototype.getFriction = function() {
		return this.m_friction;
	}, e.prototype.resetFriction = function() {
		var e = this.m_fixtureA, t = this.m_fixtureB;
		e !== null && t !== null && (this.m_friction = Fn(e.m_friction, t.m_friction));
	}, e.prototype.setRestitution = function(e) {
		this.m_restitution = e;
	}, e.prototype.getRestitution = function() {
		return this.m_restitution;
	}, e.prototype.resetRestitution = function() {
		var e = this.m_fixtureA, t = this.m_fixtureB;
		e !== null && t !== null && (this.m_restitution = In(e.m_restitution, t.m_restitution));
	}, e.prototype.setTangentSpeed = function(e) {
		this.m_tangentSpeed = e;
	}, e.prototype.getTangentSpeed = function() {
		return this.m_tangentSpeed;
	}, e.prototype.evaluate = function(e, t, n) {
		var r = this.m_fixtureA, i = this.m_fixtureB;
		r !== null && i !== null && this.m_evaluateFcn(e, t, r, this.m_indexA, n, i, this.m_indexB);
	}, e.prototype.update = function(e) {
		var t = this.m_fixtureA, n = this.m_fixtureB;
		if (t !== null && n !== null) {
			var r = t.m_body, i = n.m_body;
			if (r !== null && i !== null) {
				var a = t.m_shape, o = n.m_shape;
				if (a !== null && o !== null) {
					this.m_enabledFlag = !0;
					var s = !1, c = this.m_touchingFlag, l = t.m_isSensor, u = n.m_isSensor, d = l || u, f = r.m_xf, p = i.m_xf;
					if (d) s = Et(a, this.m_indexA, o, this.m_indexB, f, p), this.m_manifold.pointCount = 0;
					else {
						Mn.recycle(), Mn.set(this.m_manifold), this.m_manifold.recycle(), this.evaluate(this.m_manifold, f, p), s = this.m_manifold.pointCount > 0;
						for (var m = 0; m < this.m_manifold.pointCount; ++m) {
							var h = this.m_manifold.points[m];
							h.normalImpulse = 0, h.tangentImpulse = 0;
							for (var g = 0; g < Mn.pointCount; ++g) {
								var _ = Mn.points[g];
								if (_.id.key === h.id.key) {
									h.normalImpulse = _.normalImpulse, h.tangentImpulse = _.tangentImpulse;
									break;
								}
							}
						}
						s !== c && (r.setAwake(!0), i.setAwake(!0));
					}
					this.m_touchingFlag = s;
					var v = typeof e == "object" && !!e;
					!c && s && v && e.beginContact(this), c && !s && v && e.endContact(this), !d && s && v && Mn && e.preSolve(this, Mn);
				}
			}
		}
	}, e.prototype.solvePositionConstraint = function(e) {
		return this._solvePositionConstraint(e, null, null);
	}, e.prototype.solvePositionConstraintTOI = function(e, t, n) {
		return this._solvePositionConstraint(e, t, n);
	}, e.prototype._solvePositionConstraint = function(e, t, n) {
		var r = t !== null && n !== null, i = 0, a = this.m_fixtureA, o = this.m_fixtureB;
		if (a === null || o === null) return i;
		var s = a.m_body, l = o.m_body;
		if (s === null || l === null) return i;
		var u = s.c_position, d = l.c_position, f = this.p_localCenterA, p = this.p_localCenterB, m = 0, h = 0;
		r && s !== t && s !== n || (m = this.p_invMassA, h = this.p_invIA);
		var g = 0, _ = 0;
		r && l !== t && l !== n || (g = this.p_invMassB, _ = this.p_invIB), N(zn, u.c);
		var v = u.a;
		N(Vn, d.c);
		for (var y = d.a, x = 0; x < this.p_pointCount; ++x) {
			Be(Wn, f, zn, v), Be(Gn, p, Vn, y);
			var S = void 0;
			switch (this.p_type) {
				case W.e_circles:
					B(Kn, Wn, this.p_localPoint), B(qn, Gn, this.p_localPoints[0]), F(q, qn, Kn), pe(q), L(Qn, .5, Kn, .5, qn), S = z(qn, q) - z(Kn, q) - this.p_radiusA - this.p_radiusB;
					break;
				case W.e_faceA:
					be(q, Wn.q, this.p_localNormal), B(Yn, Wn, this.p_localPoint), B(Jn, Gn, this.p_localPoints[x]), S = z(Jn, q) - z(Yn, q) - this.p_radiusA - this.p_radiusB, N(Qn, Jn);
					break;
				case W.e_faceB:
					be(q, Gn.q, this.p_localNormal), B(Yn, Gn, this.p_localPoint), B(Jn, Wn, this.p_localPoints[x]), S = z(Jn, q) - z(Yn, q) - this.p_radiusA - this.p_radiusB, N(Qn, Jn), ie(q);
					break;
				default: return i;
			}
			F(Xn, Qn, zn), F(Zn, Qn, Vn), i = An(i, S);
			var C = r ? b.toiBaugarte : b.baumgarte, w = b.linearSlop, T = b.maxLinearCorrection, E = c(C * (S + w), -T, 0), D = R(Xn, q), O = R(Zn, q), k = m + g + h * D * D + _ * O * O;
			I(K, k > 0 ? -E / k : 0, q), ue(zn, m, K), v -= h * R(Xn, K), le(Vn, g, K), y += _ * R(Zn, K);
		}
		return N(u.c, zn), u.a = v, N(d.c, Vn), d.a = y, i;
	}, e.prototype.initVelocityConstraint = function(e) {
		var t = this.m_fixtureA, n = this.m_fixtureB;
		if (t !== null && n !== null) {
			var r = t.m_body, i = n.m_body;
			if (r !== null && i !== null) {
				var a = r.c_velocity, o = i.c_velocity, s = r.c_position, c = i.c_position, l = this.p_radiusA, u = this.p_radiusB, d = this.m_manifold, f = this.v_invMassA, p = this.v_invMassB, m = this.v_invIA, h = this.v_invIB, g = this.p_localCenterA, _ = this.p_localCenterB;
				N(zn, s.c);
				var v = s.a;
				N(Bn, a.v);
				var y = a.w;
				N(Vn, c.c);
				var x = c.a;
				N(Hn, o.v);
				var S = o.w;
				Be(Wn, g, zn, v), Be(Gn, _, Vn, x), Nn.recycle(), d.getWorldManifold(Nn, Wn, l, Gn, u), N(this.v_normal, Nn.normal);
				for (var C = 0; C < this.v_pointCount; ++C) {
					var w = this.v_points[C], T = Nn.points[C];
					F(w.rA, T, zn), F(w.rB, T, Vn);
					var E = R(w.rA, this.v_normal), D = R(w.rB, this.v_normal), O = f + p + m * E * E + h * D * D;
					w.normalMass = O > 0 ? 1 / O : 0, me(Un, this.v_normal, 1);
					var k = R(w.rA, Un), ee = R(w.rB, Un), A = f + p + m * k * k + h * ee * ee;
					w.tangentMass = A > 0 ? 1 / A : 0, w.velocityBias = 0;
					var te = 0;
					te += z(this.v_normal, Hn), te += z(this.v_normal, he(cr, S, w.rB)), te -= z(this.v_normal, Bn), te -= z(this.v_normal, he(cr, y, w.rA)), te < -b.velocityThreshold && (w.velocityBias = -this.v_restitution * te);
				}
				if (this.v_pointCount == 2 && e.blockSolve) {
					var ne = this.v_points[0], j = this.v_points[1], re = R(ne.rA, this.v_normal), M = R(ne.rB, this.v_normal), P = R(j.rA, this.v_normal), ie = R(j.rB, this.v_normal), ae = f + p + m * re * re + h * M * M, oe = f + p + m * P * P + h * ie * ie, se = f + p + m * re * P + h * M * ie;
					if (ae * ae < 1e3 * (ae * oe - se * se)) {
						this.v_K.ex.setNum(ae, se), this.v_K.ey.setNum(se, oe);
						var ce = this.v_K.ex.x, I = this.v_K.ey.x, le = this.v_K.ex.y, ue = this.v_K.ey.y, L = ce * ue - I * le;
						L !== 0 && (L = 1 / L), this.v_normalMass.ex.x = L * ue, this.v_normalMass.ey.x = -L * I, this.v_normalMass.ex.y = -L * le, this.v_normalMass.ey.y = L * ce;
					} else this.v_pointCount = 1;
				}
				N(s.c, zn), s.a = v, N(a.v, Bn), a.w = y, N(c.c, Vn), c.a = x, N(o.v, Hn), o.w = S;
			}
		}
	}, e.prototype.warmStartConstraint = function(e) {
		var t = this.m_fixtureA, n = this.m_fixtureB;
		if (t !== null && n !== null) {
			var r = t.m_body, i = n.m_body;
			if (r !== null && i !== null) {
				var a = r.c_velocity, o = i.c_velocity, s = this.v_invMassA, c = this.v_invIA, l = this.v_invMassB, u = this.v_invIB;
				N(Bn, a.v);
				var d = a.w;
				N(Hn, o.v);
				var f = o.w;
				N(q, this.v_normal), me(Un, q, 1);
				for (var p = 0; p < this.v_pointCount; ++p) {
					var m = this.v_points[p];
					L(K, m.normalImpulse, q, m.tangentImpulse, Un), d -= c * R(m.rA, K), ue(Bn, s, K), f += u * R(m.rB, K), le(Hn, l, K);
				}
				N(a.v, Bn), a.w = d, N(o.v, Hn), o.w = f;
			}
		}
	}, e.prototype.storeConstraintImpulses = function(e) {
		for (var t = this.m_manifold, n = 0; n < this.v_pointCount; ++n) t.points[n].normalImpulse = this.v_points[n].normalImpulse, t.points[n].tangentImpulse = this.v_points[n].tangentImpulse;
	}, e.prototype.solveVelocityConstraint = function(e) {
		var t = this.m_fixtureA, n = this.m_fixtureB;
		if (t !== null && n !== null) {
			var r = t.m_body, i = n.m_body;
			if (r !== null && i !== null) {
				var a = r.c_velocity, o = i.c_velocity, s = this.v_invMassA, l = this.v_invIA, u = this.v_invMassB, d = this.v_invIB;
				N(Bn, a.v);
				var f = a.w;
				N(Hn, o.v);
				var p = o.w;
				N(q, this.v_normal), me(Un, q, 1);
				for (var m = this.v_friction, h = 0; h < this.v_pointCount; ++h) {
					var g = this.v_points[h];
					P($n), ae($n, Hn), ae($n, he(cr, p, g.rB)), se($n, Bn), se($n, he(cr, f, g.rA));
					var _ = z($n, Un) - this.v_tangentSpeed, v = g.tangentMass * -_, y = m * g.normalImpulse, b = c(g.tangentImpulse + v, -y, y);
					v = b - g.tangentImpulse, g.tangentImpulse = b, I(K, v, Un), ue(Bn, s, K), f -= l * R(g.rA, K), le(Hn, u, K), p += d * R(g.rB, K);
				}
				if (this.v_pointCount == 1 || e.blockSolve == 0) for (var x = 0; x < this.v_pointCount; ++x) {
					var g = this.v_points[x];
					P($n), ae($n, Hn), ae($n, he(cr, p, g.rB)), se($n, Bn), se($n, he(cr, f, g.rA));
					var S = z($n, q), v = -g.normalMass * (S - g.velocityBias), b = kn(g.normalImpulse + v, 0);
					v = b - g.normalImpulse, g.normalImpulse = b, I(K, v, q), ue(Bn, s, K), f -= l * R(g.rA, K), le(Hn, u, K), p += d * R(g.rB, K);
				}
				else {
					var C = this.v_points[0], w = this.v_points[1];
					M(rr, C.normalImpulse, w.normalImpulse), P(er), ae(er, Hn), ae(er, he(cr, p, C.rB)), se(er, Bn), se(er, he(cr, f, C.rA)), P(tr), ae(tr, Hn), ae(tr, he(cr, p, w.rB)), se(tr, Bn), se(tr, he(cr, f, w.rA));
					var T = z(er, q), E = z(tr, q);
					for (M(nr, T - C.velocityBias, E - w.velocityBias), nr.x -= this.v_K.ex.x * rr.x + this.v_K.ey.x * rr.y, nr.y -= this.v_K.ex.y * rr.x + this.v_K.ey.y * rr.y;;) {
						if (P(ir), ir.x = -(this.v_normalMass.ex.x * nr.x + this.v_normalMass.ey.x * nr.y), ir.y = -(this.v_normalMass.ex.y * nr.x + this.v_normalMass.ey.y * nr.y), ir.x >= 0 && ir.y >= 0 || (ir.x = -C.normalMass * nr.x, ir.y = 0, T = 0, E = this.v_K.ex.y * ir.x + nr.y, ir.x >= 0 && E >= 0) || (ir.x = 0, ir.y = -w.normalMass * nr.y, T = this.v_K.ey.x * ir.y + nr.x, E = 0, ir.y >= 0 && T >= 0) || (ir.x = 0, ir.y = 0, T = nr.x, E = nr.y, T >= 0 && E >= 0)) {
							F(ar, ir, rr), I(or, ar.x, q), I(sr, ar.y, q), de(Bn, -s, or, -s, sr, 1, Bn), f -= l * (R(C.rA, or) + R(w.rA, sr)), de(Hn, u, or, u, sr, 1, Hn), p += d * (R(C.rB, or) + R(w.rB, sr)), C.normalImpulse = ir.x, w.normalImpulse = ir.y;
							break;
						}
						break;
					}
				}
				N(a.v, Bn), a.w = f, N(o.v, Hn), o.w = p;
			}
		}
	}, e.addType = function(e, t, n) {
		Ln[e] = Ln[e] || {}, Ln[e][t] = n;
	}, e.create = function(e, t, n, r) {
		var i = e.m_shape.m_type, a = n.m_shape.m_type, o = jn.allocate(), s;
		if (s = Ln[i] && Ln[i][a]) o.initialize(e, t, n, r, s);
		else if (s = Ln[a] && Ln[a][i]) o.initialize(n, r, e, t, s);
		else return null;
		e = o.m_fixtureA, n = o.m_fixtureB, t = o.getChildIndexA(), r = o.getChildIndexB();
		var c = e.m_body, l = n.m_body;
		return o.m_nodeA.contact = o, o.m_nodeA.other = l, o.m_nodeA.prev = null, o.m_nodeA.next = c.m_contactList, c.m_contactList != null && (c.m_contactList.prev = o.m_nodeA), c.m_contactList = o.m_nodeA, o.m_nodeB.contact = o, o.m_nodeB.other = c, o.m_nodeB.prev = null, o.m_nodeB.next = l.m_contactList, l.m_contactList != null && (l.m_contactList.prev = o.m_nodeB), l.m_contactList = o.m_nodeB, e.isSensor() == 0 && n.isSensor() == 0 && (c.setAwake(!0), l.setAwake(!0)), o;
	}, e.destroy = function(e, t) {
		var n = e.m_fixtureA, r = e.m_fixtureB;
		if (n !== null && r !== null) {
			var i = n.m_body, a = r.m_body;
			i !== null && a !== null && (e.isTouching() && t.endContact(e), e.m_nodeA.prev && (e.m_nodeA.prev.next = e.m_nodeA.next), e.m_nodeA.next && (e.m_nodeA.next.prev = e.m_nodeA.prev), e.m_nodeA == i.m_contactList && (i.m_contactList = e.m_nodeA.next), e.m_nodeB.prev && (e.m_nodeB.prev.next = e.m_nodeB.next), e.m_nodeB.next && (e.m_nodeB.next.prev = e.m_nodeB.prev), e.m_nodeB == a.m_contactList && (a.m_contactList = e.m_nodeB.next), e.m_manifold.pointCount > 0 && !n.m_isSensor && !r.m_isSensor && (i.setAwake(!0), a.setAwake(!0)), jn.release(e));
		}
	}, e;
})(), ur = {
	gravity: m.zero(),
	allowSleep: !0,
	warmStarting: !0,
	continuousPhysics: !0,
	subStepping: !1,
	blockSolve: !0,
	velocityIterations: 8,
	positionIterations: 3
}, dr = (function() {
	function e(t) {
		if (!(this instanceof e)) return new e(t);
		this.s_step = new Zt(), t ? m.isValid(t) && (t = { gravity: t }) : t = {}, t = r(t, ur), this.m_solver = new ln(this), this.m_broadPhase = new ee(), this.m_contactList = null, this.m_contactCount = 0, this.m_bodyList = null, this.m_bodyCount = 0, this.m_jointList = null, this.m_jointCount = 0, this.m_stepComplete = !0, this.m_allowSleep = t.allowSleep, this.m_gravity = m.clone(t.gravity), this.m_clearForces = !0, this.m_newFixture = !1, this.m_locked = !1, this.m_warmStarting = t.warmStarting, this.m_continuousPhysics = t.continuousPhysics, this.m_subStepping = t.subStepping, this.m_blockSolve = t.blockSolve, this.m_velocityIterations = t.velocityIterations, this.m_positionIterations = t.positionIterations, this.m_t = 0, this.m_step_callback = [];
	}
	return e.prototype._serialize = function() {
		for (var e = [], t = [], n = this.getBodyList(); n; n = n.getNext()) e.push(n);
		for (var r = this.getJointList(); r; r = r.getNext()) typeof r._serialize == "function" && t.push(r);
		return {
			gravity: this.m_gravity,
			bodies: e,
			joints: t
		};
	}, e._deserialize = function(t, n, r) {
		if (!t) return new e();
		var i = new e(t.gravity);
		if (t.bodies) for (var a = t.bodies.length - 1; a >= 0; --a) i._addBody(r(H, t.bodies[a], i));
		if (t.joints) for (var a = t.joints.length - 1; a >= 0; a--) i.createJoint(r(it, t.joints[a], i));
		return i;
	}, e.prototype.getBodyList = function() {
		return this.m_bodyList;
	}, e.prototype.getJointList = function() {
		return this.m_jointList;
	}, e.prototype.getContactList = function() {
		return this.m_contactList;
	}, e.prototype.getBodyCount = function() {
		return this.m_bodyCount;
	}, e.prototype.getJointCount = function() {
		return this.m_jointCount;
	}, e.prototype.getContactCount = function() {
		return this.m_contactCount;
	}, e.prototype.setGravity = function(e) {
		this.m_gravity.set(e);
	}, e.prototype.getGravity = function() {
		return this.m_gravity;
	}, e.prototype.isLocked = function() {
		return this.m_locked;
	}, e.prototype.setAllowSleeping = function(e) {
		if (e != this.m_allowSleep && (this.m_allowSleep = e, this.m_allowSleep == 0)) for (var t = this.m_bodyList; t; t = t.m_next) t.setAwake(!0);
	}, e.prototype.getAllowSleeping = function() {
		return this.m_allowSleep;
	}, e.prototype.setWarmStarting = function(e) {
		this.m_warmStarting = e;
	}, e.prototype.getWarmStarting = function() {
		return this.m_warmStarting;
	}, e.prototype.setContinuousPhysics = function(e) {
		this.m_continuousPhysics = e;
	}, e.prototype.getContinuousPhysics = function() {
		return this.m_continuousPhysics;
	}, e.prototype.setSubStepping = function(e) {
		this.m_subStepping = e;
	}, e.prototype.getSubStepping = function() {
		return this.m_subStepping;
	}, e.prototype.setAutoClearForces = function(e) {
		this.m_clearForces = e;
	}, e.prototype.getAutoClearForces = function() {
		return this.m_clearForces;
	}, e.prototype.clearForces = function() {
		for (var e = this.m_bodyList; e; e = e.getNext()) e.m_force.setZero(), e.m_torque = 0;
	}, e.prototype.queryAABB = function(e, t) {
		var n = this.m_broadPhase;
		this.m_broadPhase.query(e, function(e) {
			return t(n.getUserData(e).fixture);
		});
	}, e.prototype.rayCast = function(e, t, n) {
		var r = this.m_broadPhase;
		this.m_broadPhase.rayCast({
			maxFraction: 1,
			p1: e,
			p2: t
		}, function(e, t) {
			var i = r.getUserData(t), a = i.fixture, o = i.childIndex, s = {};
			if (a.rayCast(s, e, o)) {
				var c = s.fraction;
				return n(a, m.add(m.mulNumVec2(1 - c, e.p1), m.mulNumVec2(c, e.p2)), s.normal, c);
			}
			return e.maxFraction;
		});
	}, e.prototype.getProxyCount = function() {
		return this.m_broadPhase.getProxyCount();
	}, e.prototype.getTreeHeight = function() {
		return this.m_broadPhase.getTreeHeight();
	}, e.prototype.getTreeBalance = function() {
		return this.m_broadPhase.getTreeBalance();
	}, e.prototype.getTreeQuality = function() {
		return this.m_broadPhase.getTreeQuality();
	}, e.prototype.shiftOrigin = function(e) {
		if (!this.isLocked()) {
			for (var t = this.m_bodyList; t; t = t.m_next) t.m_xf.p.sub(e), t.m_sweep.c0.sub(e), t.m_sweep.c.sub(e);
			for (var n = this.m_jointList; n; n = n.m_next) n.shiftOrigin(e);
			this.m_broadPhase.shiftOrigin(e);
		}
	}, e.prototype._addBody = function(e) {
		this.isLocked() || (e.m_prev = null, e.m_next = this.m_bodyList, this.m_bodyList && (this.m_bodyList.m_prev = e), this.m_bodyList = e, ++this.m_bodyCount, this.publish("add-body", e));
	}, e.prototype.createBody = function(e, t) {
		if (this.isLocked()) return null;
		var n = {};
		e && (m.isValid(e) ? n = {
			position: e,
			angle: t
		} : typeof e == "object" && (n = e));
		var r = new H(this, n);
		return this._addBody(r), r;
	}, e.prototype.createDynamicBody = function(e, t) {
		var n = {};
		return e && (m.isValid(e) ? n = {
			position: e,
			angle: t
		} : typeof e == "object" && (n = e)), n.type = "dynamic", this.createBody(n);
	}, e.prototype.createKinematicBody = function(e, t) {
		var n = {};
		return e && (m.isValid(e) ? n = {
			position: e,
			angle: t
		} : typeof e == "object" && (n = e)), n.type = "kinematic", this.createBody(n);
	}, e.prototype.destroyBody = function(e) {
		if (!this.isLocked()) {
			if (e.m_destroyed) return !1;
			for (var t = e.m_jointList; t;) {
				var n = t;
				t = t.next, this.publish("remove-joint", n.joint), this.destroyJoint(n.joint), e.m_jointList = t;
			}
			e.m_jointList = null;
			for (var r = e.m_contactList; r;) {
				var i = r;
				r = r.next, this.destroyContact(i.contact), e.m_contactList = r;
			}
			e.m_contactList = null;
			for (var a = e.m_fixtureList; a;) {
				var o = a;
				a = a.m_next, this.publish("remove-fixture", o), o.destroyProxies(this.m_broadPhase), e.m_fixtureList = a;
			}
			return e.m_fixtureList = null, e.m_prev && (e.m_prev.m_next = e.m_next), e.m_next && (e.m_next.m_prev = e.m_prev), e == this.m_bodyList && (this.m_bodyList = e.m_next), e.m_destroyed = !0, --this.m_bodyCount, this.publish("remove-body", e), !0;
		}
	}, e.prototype.createJoint = function(e) {
		if (this.isLocked()) return null;
		if (e.m_prev = null, e.m_next = this.m_jointList, this.m_jointList && (this.m_jointList.m_prev = e), this.m_jointList = e, ++this.m_jointCount, e.m_edgeA.joint = e, e.m_edgeA.other = e.m_bodyB, e.m_edgeA.prev = null, e.m_edgeA.next = e.m_bodyA.m_jointList, e.m_bodyA.m_jointList && (e.m_bodyA.m_jointList.prev = e.m_edgeA), e.m_bodyA.m_jointList = e.m_edgeA, e.m_edgeB.joint = e, e.m_edgeB.other = e.m_bodyA, e.m_edgeB.prev = null, e.m_edgeB.next = e.m_bodyB.m_jointList, e.m_bodyB.m_jointList && (e.m_bodyB.m_jointList.prev = e.m_edgeB), e.m_bodyB.m_jointList = e.m_edgeB, e.m_collideConnected == 0) for (var t = e.m_bodyB.getContactList(); t; t = t.next) t.other == e.m_bodyA && t.contact.flagForFiltering();
		return this.publish("add-joint", e), e;
	}, e.prototype.destroyJoint = function(e) {
		if (!this.isLocked()) {
			e.m_prev && (e.m_prev.m_next = e.m_next), e.m_next && (e.m_next.m_prev = e.m_prev), e == this.m_jointList && (this.m_jointList = e.m_next);
			var t = e.m_bodyA, n = e.m_bodyB;
			if (t.setAwake(!0), n.setAwake(!0), e.m_edgeA.prev && (e.m_edgeA.prev.next = e.m_edgeA.next), e.m_edgeA.next && (e.m_edgeA.next.prev = e.m_edgeA.prev), e.m_edgeA == t.m_jointList && (t.m_jointList = e.m_edgeA.next), e.m_edgeA.prev = null, e.m_edgeA.next = null, e.m_edgeB.prev && (e.m_edgeB.prev.next = e.m_edgeB.next), e.m_edgeB.next && (e.m_edgeB.next.prev = e.m_edgeB.prev), e.m_edgeB == n.m_jointList && (n.m_jointList = e.m_edgeB.next), e.m_edgeB.prev = null, e.m_edgeB.next = null, --this.m_jointCount, e.m_collideConnected == 0) for (var r = n.getContactList(); r;) r.other == t && r.contact.flagForFiltering(), r = r.next;
			this.publish("remove-joint", e);
		}
	}, e.prototype.step = function(e, t, n) {
		if (this.publish("pre-step", e), (t | 0) !== t && (t = 0), t ||= this.m_velocityIterations, n ||= this.m_positionIterations, this.m_newFixture &&= (this.findNewContacts(), !1), this.m_locked = !0, this.s_step.reset(e), this.s_step.velocityIterations = t, this.s_step.positionIterations = n, this.s_step.warmStarting = this.m_warmStarting, this.s_step.blockSolve = this.m_blockSolve, this.updateContacts(), this.m_stepComplete && e > 0) {
			this.m_solver.solveWorld(this.s_step);
			for (var r = this.m_bodyList; r; r = r.getNext()) r.m_islandFlag != 0 && (r.isStatic() || r.synchronizeFixtures());
			this.findNewContacts();
		}
		this.m_continuousPhysics && e > 0 && this.m_solver.solveWorldTOI(this.s_step), this.m_clearForces && this.clearForces(), this.m_locked = !1;
		for (var i; i = this.m_step_callback.shift();) i(this);
		this.publish("post-step", e);
	}, e.prototype.queueUpdate = function(e) {
		this.isLocked() ? this.m_step_callback.push(e) : e(this);
	}, e.prototype.findNewContacts = function() {
		var e = this;
		this.m_broadPhase.updatePairs(function(t, n) {
			return e.createContact(t, n);
		});
	}, e.prototype.createContact = function(e, t) {
		var n = e.fixture, r = t.fixture, i = e.childIndex, a = t.childIndex, o = n.getBody(), s = r.getBody();
		if (o != s) {
			for (var c = s.getContactList(); c;) {
				if (c.other == o) {
					var l = c.contact.getFixtureA(), u = c.contact.getFixtureB(), d = c.contact.getChildIndexA(), f = c.contact.getChildIndexB();
					if (l == n && u == r && d == i && f == a || l == r && u == n && d == a && f == i) return;
				}
				c = c.next;
			}
			if (s.shouldCollide(o) != 0 && r.shouldCollide(n) != 0) {
				var p = lr.create(n, i, r, a);
				p != null && (p.m_prev = null, this.m_contactList != null && (p.m_next = this.m_contactList, this.m_contactList.m_prev = p), this.m_contactList = p, ++this.m_contactCount);
			}
		}
	}, e.prototype.updateContacts = function() {
		for (var e, t = this.m_contactList; e = t;) {
			t = e.getNext();
			var n = e.getFixtureA(), r = e.getFixtureB(), i = e.getChildIndexA(), a = e.getChildIndexB(), o = n.getBody(), s = r.getBody();
			if (e.m_filterFlag) {
				if (s.shouldCollide(o) == 0 || r.shouldCollide(n) == 0) {
					this.destroyContact(e);
					continue;
				}
				e.m_filterFlag = !1;
			}
			var c = o.isAwake() && !o.isStatic(), l = s.isAwake() && !s.isStatic();
			if (c != 0 || l != 0) {
				var u = n.m_proxies[i].proxyId, d = r.m_proxies[a].proxyId;
				this.m_broadPhase.testOverlap(u, d) == 0 ? this.destroyContact(e) : e.update(this);
			}
		}
	}, e.prototype.destroyContact = function(e) {
		e.m_prev && (e.m_prev.m_next = e.m_next), e.m_next && (e.m_next.m_prev = e.m_prev), e == this.m_contactList && (this.m_contactList = e.m_next), lr.destroy(e, this), --this.m_contactCount;
	}, e.prototype.on = function(e, t) {
		return typeof e != "string" || typeof t != "function" || (this._listeners ||= {}, this._listeners[e] || (this._listeners[e] = []), this._listeners[e].push(t)), this;
	}, e.prototype.off = function(e, t) {
		if (typeof e != "string" || typeof t != "function") return this;
		var n = this._listeners && this._listeners[e];
		if (!n || !n.length) return this;
		var r = n.indexOf(t);
		return r >= 0 && n.splice(r, 1), this;
	}, e.prototype.publish = function(e, t, n, r) {
		var i = this._listeners && this._listeners[e];
		if (!i || !i.length) return 0;
		for (var a = 0; a < i.length; a++) i[a].call(this, t, n, r);
		return i.length;
	}, e.prototype.beginContact = function(e) {
		this.publish("begin-contact", e);
	}, e.prototype.endContact = function(e) {
		this.publish("end-contact", e);
	}, e.prototype.preSolve = function(e, t) {
		this.publish("pre-solve", e, t);
	}, e.prototype.postSolve = function(e, t) {
		this.publish("post-solve", e, t);
	}, e;
})(), J = (function() {
	function e(t, n, r) {
		if (!(this instanceof e)) return new e(t, n, r);
		t === void 0 ? (this.x = 0, this.y = 0, this.z = 0) : typeof t == "object" ? (this.x = t.x, this.y = t.y, this.z = t.z) : (this.x = t, this.y = n, this.z = r);
	}
	return e.prototype._serialize = function() {
		return {
			x: this.x,
			y: this.y,
			z: this.z
		};
	}, e._deserialize = function(t) {
		var n = Object.create(e.prototype);
		return n.x = t.x, n.y = t.y, n.z = t.z, n;
	}, e.neo = function(t, n, r) {
		var i = Object.create(e.prototype);
		return i.x = t, i.y = n, i.z = r, i;
	}, e.zero = function() {
		var t = Object.create(e.prototype);
		return t.x = 0, t.y = 0, t.z = 0, t;
	}, e.clone = function(t) {
		return e.neo(t.x, t.y, t.z);
	}, e.prototype.toString = function() {
		return JSON.stringify(this);
	}, e.isValid = function(e) {
		return e != null && Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.z);
	}, e.assert = function(e) {}, e.prototype.setZero = function() {
		return this.x = 0, this.y = 0, this.z = 0, this;
	}, e.prototype.set = function(e, t, n) {
		return this.x = e, this.y = t, this.z = n, this;
	}, e.prototype.add = function(e) {
		return this.x += e.x, this.y += e.y, this.z += e.z, this;
	}, e.prototype.sub = function(e) {
		return this.x -= e.x, this.y -= e.y, this.z -= e.z, this;
	}, e.prototype.mul = function(e) {
		return this.x *= e, this.y *= e, this.z *= e, this;
	}, e.areEqual = function(e, t) {
		return e === t || typeof e == "object" && !!e && typeof t == "object" && !!t && e.x === t.x && e.y === t.y && e.z === t.z;
	}, e.dot = function(e, t) {
		return e.x * t.x + e.y * t.y + e.z * t.z;
	}, e.cross = function(t, n) {
		return new e(t.y * n.z - t.z * n.y, t.z * n.x - t.x * n.z, t.x * n.y - t.y * n.x);
	}, e.add = function(t, n) {
		return new e(t.x + n.x, t.y + n.y, t.z + n.z);
	}, e.sub = function(t, n) {
		return new e(t.x - n.x, t.y - n.y, t.z - n.z);
	}, e.mul = function(t, n) {
		return new e(n * t.x, n * t.y, n * t.z);
	}, e.prototype.neg = function() {
		return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
	}, e.neg = function(t) {
		return new e(-t.x, -t.y, -t.z);
	}, e;
})(), fr = j(0, 0), pr = j(0, 0), mr = (function(e) {
	t(n, e);
	function n(t, r) {
		var i = this;
		return i instanceof n ? (i = e.call(this) || this, i.m_type = n.TYPE, i.m_radius = b.polygonRadius, i.m_vertex1 = t ? m.clone(t) : m.zero(), i.m_vertex2 = r ? m.clone(r) : m.zero(), i.m_vertex0 = m.zero(), i.m_vertex3 = m.zero(), i.m_hasVertex0 = !1, i.m_hasVertex3 = !1, i) : new n(t, r);
	}
	return n.prototype._serialize = function() {
		return {
			type: this.m_type,
			vertex1: this.m_vertex1,
			vertex2: this.m_vertex2,
			vertex0: this.m_vertex0,
			vertex3: this.m_vertex3
		};
	}, n._deserialize = function(e) {
		var t = new n(e.vertex1, e.vertex2);
		return t.m_hasVertex0 && t.setPrevVertex(e.vertex0), t.m_hasVertex3 && t.setNextVertex(e.vertex3), t;
	}, n.prototype._reset = function() {}, n.prototype.getRadius = function() {
		return this.m_radius;
	}, n.prototype.getType = function() {
		return this.m_type;
	}, n.prototype.setNext = function(e) {
		return this.setNextVertex(e);
	}, n.prototype.setNextVertex = function(e) {
		return e ? (this.m_vertex3.setVec2(e), this.m_hasVertex3 = !0) : (this.m_vertex3.setZero(), this.m_hasVertex3 = !1), this;
	}, n.prototype.getNextVertex = function() {
		return this.m_vertex3;
	}, n.prototype.setPrev = function(e) {
		return this.setPrevVertex(e);
	}, n.prototype.setPrevVertex = function(e) {
		return e ? (this.m_vertex0.setVec2(e), this.m_hasVertex0 = !0) : (this.m_vertex0.setZero(), this.m_hasVertex0 = !1), this;
	}, n.prototype.getPrevVertex = function() {
		return this.m_vertex0;
	}, n.prototype._set = function(e, t) {
		return this.m_vertex1.setVec2(e), this.m_vertex2.setVec2(t), this.m_hasVertex0 = !1, this.m_hasVertex3 = !1, this;
	}, n.prototype._clone = function() {
		var e = new n();
		return e.m_type = this.m_type, e.m_radius = this.m_radius, e.m_vertex1.setVec2(this.m_vertex1), e.m_vertex2.setVec2(this.m_vertex2), e.m_vertex0.setVec2(this.m_vertex0), e.m_vertex3.setVec2(this.m_vertex3), e.m_hasVertex0 = this.m_hasVertex0, e.m_hasVertex3 = this.m_hasVertex3, e;
	}, n.prototype.getChildCount = function() {
		return 1;
	}, n.prototype.testPoint = function(e, t) {
		return !1;
	}, n.prototype.rayCast = function(e, t, n, r) {
		var i = V.mulTVec2(n.q, m.sub(t.p1, n.p)), a = V.mulTVec2(n.q, m.sub(t.p2, n.p)), o = m.sub(a, i), s = this.m_vertex1, c = this.m_vertex2, l = m.sub(c, s), u = m.neo(l.y, -l.x);
		u.normalize();
		var d = m.dot(u, m.sub(s, i)), f = m.dot(u, o);
		if (f == 0) return !1;
		var p = d / f;
		if (p < 0 || t.maxFraction < p) return !1;
		var h = m.add(i, m.mulNumVec2(p, o)), g = m.sub(c, s), _ = m.dot(g, g);
		if (_ == 0) return !1;
		var v = m.dot(m.sub(h, s), g) / _;
		return v < 0 || 1 < v ? !1 : (e.fraction = p, e.normal = d > 0 ? V.mulVec2(n.q, u).neg() : V.mulVec2(n.q, u), !0);
	}, n.prototype.computeAABB = function(e, t, n) {
		B(fr, t, this.m_vertex1), B(pr, t, this.m_vertex2), _.combinePoints(e, fr, pr), _.extend(e, this.m_radius);
	}, n.prototype.computeMass = function(e, t) {
		e.mass = 0, L(e.center, .5, this.m_vertex1, .5, this.m_vertex2), e.I = 0;
	}, n.prototype.computeDistanceProxy = function(e) {
		e.m_vertices[0] = this.m_vertex1, e.m_vertices[1] = this.m_vertex2, e.m_vertices.length = 2, e.m_count = 2, e.m_radius = this.m_radius;
	}, n.TYPE = "edge", n;
})(Ve), hr = j(0, 0), gr = j(0, 0), _r = (function(e) {
	t(n, e);
	function n(t, r) {
		var i = this;
		return i instanceof n ? (i = e.call(this) || this, i.m_type = n.TYPE, i.m_radius = b.polygonRadius, i.m_vertices = [], i.m_count = 0, i.m_prevVertex = null, i.m_nextVertex = null, i.m_hasPrevVertex = !1, i.m_hasNextVertex = !1, i.m_isLoop = !!r, t && t.length && (r ? i._createLoop(t) : i._createChain(t)), i) : new n(t, r);
	}
	return n.prototype._serialize = function() {
		var e = {
			type: this.m_type,
			vertices: this.m_isLoop ? this.m_vertices.slice(0, this.m_vertices.length - 1) : this.m_vertices,
			isLoop: this.m_isLoop,
			hasPrevVertex: this.m_hasPrevVertex,
			hasNextVertex: this.m_hasNextVertex,
			prevVertex: null,
			nextVertex: null
		};
		return this.m_prevVertex && (e.prevVertex = this.m_prevVertex), this.m_nextVertex && (e.nextVertex = this.m_nextVertex), e;
	}, n._deserialize = function(e, t, r) {
		var i = [];
		if (e.vertices) for (var a = 0; a < e.vertices.length; a++) i.push(e.vertices[a]);
		var o = new n(i, e.isLoop);
		return e.prevVertex && o.setPrevVertex(e.prevVertex), e.nextVertex && o.setNextVertex(e.nextVertex), o;
	}, n.prototype.getType = function() {
		return this.m_type;
	}, n.prototype.getRadius = function() {
		return this.m_radius;
	}, n.prototype._createLoop = function(e) {
		if (!(e.length < 3)) {
			var t;
			this.m_vertices = [], this.m_count = e.length + 1;
			for (var t = 0; t < e.length; ++t) this.m_vertices[t] = m.clone(e[t]);
			return this.m_vertices[e.length] = m.clone(e[0]), this.m_prevVertex = this.m_vertices[this.m_count - 2], this.m_nextVertex = this.m_vertices[1], this.m_hasPrevVertex = !0, this.m_hasNextVertex = !0, this;
		}
	}, n.prototype._createChain = function(e) {
		var t;
		this.m_vertices = [], this.m_count = e.length;
		for (var t = 0; t < e.length; ++t) this.m_vertices[t] = m.clone(e[t]);
		return this.m_prevVertex = null, this.m_nextVertex = null, this.m_hasPrevVertex = !1, this.m_hasNextVertex = !1, this;
	}, n.prototype._reset = function() {
		this.m_isLoop ? this._createLoop(this.m_vertices.slice(0, this.m_vertices.length - 1)) : this._createChain(this.m_vertices);
	}, n.prototype.setPrevVertex = function(e) {
		this.m_prevVertex = e, this.m_hasPrevVertex = !0;
	}, n.prototype.getPrevVertex = function() {
		return this.m_prevVertex;
	}, n.prototype.setNextVertex = function(e) {
		this.m_nextVertex = e, this.m_hasNextVertex = !0;
	}, n.prototype.getNextVertex = function() {
		return this.m_nextVertex;
	}, n.prototype._clone = function() {
		var e = new n();
		return e._createChain(this.m_vertices), e.m_type = this.m_type, e.m_radius = this.m_radius, e.m_prevVertex = this.m_prevVertex, e.m_nextVertex = this.m_nextVertex, e.m_hasPrevVertex = this.m_hasPrevVertex, e.m_hasNextVertex = this.m_hasNextVertex, e;
	}, n.prototype.getChildCount = function() {
		return this.m_count - 1;
	}, n.prototype.getChildEdge = function(e, t) {
		e.m_type = mr.TYPE, e.m_radius = this.m_radius, e.m_vertex1 = this.m_vertices[t], e.m_vertex2 = this.m_vertices[t + 1], t > 0 ? (e.m_vertex0 = this.m_vertices[t - 1], e.m_hasVertex0 = !0) : (e.m_vertex0 = this.m_prevVertex, e.m_hasVertex0 = this.m_hasPrevVertex), t < this.m_count - 2 ? (e.m_vertex3 = this.m_vertices[t + 2], e.m_hasVertex3 = !0) : (e.m_vertex3 = this.m_nextVertex, e.m_hasVertex3 = this.m_hasNextVertex);
	}, n.prototype.getVertex = function(e) {
		return e < this.m_count ? this.m_vertices[e] : this.m_vertices[0];
	}, n.prototype.isLoop = function() {
		return this.m_isLoop;
	}, n.prototype.testPoint = function(e, t) {
		return !1;
	}, n.prototype.rayCast = function(e, t, n, r) {
		return new mr(this.getVertex(r), this.getVertex(r + 1)).rayCast(e, t, n, 0);
	}, n.prototype.computeAABB = function(e, t, n) {
		B(hr, t, this.getVertex(n)), B(gr, t, this.getVertex(n + 1)), _.combinePoints(e, hr, gr);
	}, n.prototype.computeMass = function(e, t) {
		e.mass = 0, P(e.center), e.I = 0;
	}, n.prototype.computeDistanceProxy = function(e, t) {
		e.m_vertices[0] = this.getVertex(t), e.m_vertices[1] = this.getVertex(t + 1), e.m_count = 2, e.m_radius = this.m_radius;
	}, n.TYPE = "chain", n;
})(Ve), vr = Math.max, yr = Math.min, br = j(0, 0), xr = j(0, 0), Sr = j(0, 0), Cr = j(0, 0), wr = j(0, 0), Tr = j(0, 0), Er = (function(e) {
	t(n, e);
	function n(t) {
		var r = this;
		return r instanceof n ? (r = e.call(this) || this, r.m_type = n.TYPE, r.m_radius = b.polygonRadius, r.m_centroid = m.zero(), r.m_vertices = [], r.m_normals = [], r.m_count = 0, t && t.length && r._set(t), r) : new n(t);
	}
	return n.prototype._serialize = function() {
		return {
			type: this.m_type,
			vertices: this.m_vertices
		};
	}, n._deserialize = function(e, t, r) {
		var i = [];
		if (e.vertices) for (var a = 0; a < e.vertices.length; a++) i.push(e.vertices[a]);
		return new n(i);
	}, n.prototype.getType = function() {
		return this.m_type;
	}, n.prototype.getRadius = function() {
		return this.m_radius;
	}, n.prototype._clone = function() {
		var e = new n();
		e.m_type = this.m_type, e.m_radius = this.m_radius, e.m_count = this.m_count, e.m_centroid.setVec2(this.m_centroid);
		for (var t = 0; t < this.m_count; t++) e.m_vertices.push(this.m_vertices[t].clone());
		for (var t = 0; t < this.m_normals.length; t++) e.m_normals.push(this.m_normals[t].clone());
		return e;
	}, n.prototype.getChildCount = function() {
		return 1;
	}, n.prototype._reset = function() {
		this._set(this.m_vertices);
	}, n.prototype._set = function(e) {
		if (e.length < 3) this._setAsBox(1, 1);
		else {
			for (var t = yr(e.length, b.maxPolygonVertices), n = [], r = 0; r < t; ++r) {
				for (var i = e[r], a = !0, o = 0; o < n.length; ++o) if (m.distanceSquared(i, n[o]) < .25 * b.linearSlopSquared) {
					a = !1;
					break;
				}
				a && n.push(m.clone(i));
			}
			if (t = n.length, t < 3) this._setAsBox(1, 1);
			else {
				for (var s = 0, c = n[0].x, r = 1; r < t; ++r) {
					var l = n[r].x;
					(l > c || l === c && n[r].y < n[s].y) && (s = r, c = l);
				}
				for (var u = [], d = 0, f = s;;) {
					u[d] = f;
					for (var p = 0, o = 1; o < t; ++o) if (p === f) p = o;
					else {
						var h = m.sub(n[p], n[u[d]]), i = m.sub(n[o], n[u[d]]), g = m.crossVec2Vec2(h, i);
						g < 0 && (p = o), g === 0 && i.lengthSquared() > h.lengthSquared() && (p = o);
					}
					if (++d, f = p, p === s) break;
				}
				if (d < 3) this._setAsBox(1, 1);
				else {
					this.m_count = d, this.m_vertices = [];
					for (var r = 0; r < d; ++r) this.m_vertices[r] = n[u[r]];
					for (var r = 0; r < d; ++r) {
						var _ = r, v = r + 1 < d ? r + 1 : 0, y = m.sub(this.m_vertices[v], this.m_vertices[_]);
						this.m_normals[r] = m.crossVec2Num(y, 1), this.m_normals[r].normalize();
					}
					this.m_centroid = Dr(this.m_vertices, d);
				}
			}
		}
	}, n.prototype._setAsBox = function(e, t, n, r) {
		if (this.m_vertices[0] = m.neo(e, -t), this.m_vertices[1] = m.neo(e, t), this.m_vertices[2] = m.neo(-e, t), this.m_vertices[3] = m.neo(-e, -t), this.m_normals[0] = m.neo(1, 0), this.m_normals[1] = m.neo(0, 1), this.m_normals[2] = m.neo(-1, 0), this.m_normals[3] = m.neo(0, -1), this.m_count = 4, n && m.isValid(n)) {
			r ||= 0, N(this.m_centroid, n);
			var i = Fe.identity();
			i.p.setVec2(n), i.q.setAngle(r);
			for (var a = 0; a < this.m_count; ++a) this.m_vertices[a] = Fe.mulVec2(i, this.m_vertices[a]), this.m_normals[a] = V.mulVec2(i.q, this.m_normals[a]);
		}
	}, n.prototype.testPoint = function(e, t) {
		for (var n = Te(br, e, t), r = 0; r < this.m_count; ++r) if (z(this.m_normals[r], n) - z(this.m_normals[r], this.m_vertices[r]) > 0) return !1;
		return !0;
	}, n.prototype.rayCast = function(e, t, n, r) {
		for (var i = V.mulTVec2(n.q, m.sub(t.p1, n.p)), a = V.mulTVec2(n.q, m.sub(t.p2, n.p)), o = m.sub(a, i), s = 0, c = t.maxFraction, l = -1, u = 0; u < this.m_count; ++u) {
			var d = m.dot(this.m_normals[u], m.sub(this.m_vertices[u], i)), f = m.dot(this.m_normals[u], o);
			if (f == 0) {
				if (d < 0) return !1;
			} else f < 0 && d < s * f ? (s = d / f, l = u) : f > 0 && d < c * f && (c = d / f);
			if (c < s) return !1;
		}
		return l >= 0 && (e.fraction = s, e.normal = V.mulVec2(n.q, this.m_normals[l]), !0);
	}, n.prototype.computeAABB = function(e, t, n) {
		for (var r = 1e400, i = 1e400, a = -1e400, o = -1e400, s = 0; s < this.m_count; ++s) {
			var c = B(br, t, this.m_vertices[s]);
			r = yr(r, c.x), a = vr(a, c.x), i = yr(i, c.y), o = vr(o, c.y);
		}
		M(e.lowerBound, r - this.m_radius, i - this.m_radius), M(e.upperBound, a + this.m_radius, o + this.m_radius);
	}, n.prototype.computeMass = function(e, t) {
		P(wr);
		var n = 0, r = 0;
		P(Tr);
		for (var i = 0; i < this.m_count; ++i) ae(Tr, this.m_vertices[i]);
		I(Tr, 1 / this.m_count, Tr);
		for (var a = 1 / 3, i = 0; i < this.m_count; ++i) {
			F(Sr, this.m_vertices[i], Tr), i + 1 < this.m_count ? F(Cr, this.m_vertices[i + 1], Tr) : F(Cr, this.m_vertices[0], Tr);
			var o = R(Sr, Cr), s = .5 * o;
			n += s, L(br, s * a, Sr, s * a, Cr), ae(wr, br);
			var c = Sr.x, l = Sr.y, u = Cr.x, d = Cr.y, f = c * c + u * c + u * u, p = l * l + d * l + d * d;
			r += .25 * a * o * (f + p);
		}
		e.mass = t * n, I(wr, 1 / n, wr), oe(e.center, wr, Tr), e.I = t * r, e.I += e.mass * (z(e.center, e.center) - z(wr, wr));
	}, n.prototype.validate = function() {
		for (var e = 0; e < this.m_count; ++e) {
			var t = e, n = e < this.m_count - 1 ? t + 1 : 0, r = this.m_vertices[t];
			F(xr, this.m_vertices[n], r);
			for (var i = 0; i < this.m_count; ++i) if (i != t && i != n && R(xr, F(br, this.m_vertices[i], r)) < 0) return !1;
		}
		return !0;
	}, n.prototype.computeDistanceProxy = function(e) {
		for (var t = 0; t < this.m_count; ++t) e.m_vertices[t] = this.m_vertices[t];
		e.m_vertices.length = this.m_count, e.m_count = this.m_count, e.m_radius = this.m_radius;
	}, n.TYPE = "polygon", n;
})(Ve);
function Dr(e, t) {
	for (var n = m.zero(), r = 0, i = m.zero(), a, o = 1 / 3, a = 0; a < t; ++a) {
		var s = i, c = e[a], l = a + 1 < t ? e[a + 1] : e[0], u = m.sub(c, s), d = m.sub(l, s), f = .5 * m.crossVec2Vec2(u, d);
		r += f, de(br, 1, s, 1, c, 1, l), le(n, f * o, br);
	}
	return n.mul(1 / r), n;
}
var Or = Math.sqrt, kr = Math.PI, Ar = j(0, 0), jr = (function(e) {
	t(n, e);
	function n(t, r) {
		var i = this;
		return i instanceof n ? (i = e.call(this) || this, i.m_type = n.TYPE, i.m_p = m.zero(), i.m_radius = 1, typeof t == "object" && m.isValid(t) ? (i.m_p.setVec2(t), typeof r == "number" && (i.m_radius = r)) : typeof t == "number" && (i.m_radius = t), i) : new n(t, r);
	}
	return n.prototype._serialize = function() {
		return {
			type: this.m_type,
			p: this.m_p,
			radius: this.m_radius
		};
	}, n._deserialize = function(e) {
		return new n(e.p, e.radius);
	}, n.prototype._reset = function() {}, n.prototype.getType = function() {
		return this.m_type;
	}, n.prototype.getRadius = function() {
		return this.m_radius;
	}, n.prototype.getCenter = function() {
		return this.m_p;
	}, n.prototype._clone = function() {
		var e = new n();
		return e.m_type = this.m_type, e.m_radius = this.m_radius, e.m_p = this.m_p.clone(), e;
	}, n.prototype.getChildCount = function() {
		return 1;
	}, n.prototype.testPoint = function(e, t) {
		return ve(t, B(Ar, e, this.m_p)) <= this.m_radius * this.m_radius;
	}, n.prototype.rayCast = function(e, t, n, r) {
		var i = m.add(n.p, V.mulVec2(n.q, this.m_p)), o = m.sub(t.p1, i), s = m.dot(o, o) - this.m_radius * this.m_radius, c = m.sub(t.p2, t.p1), l = m.dot(o, c), u = m.dot(c, c), d = l * l - u * s;
		if (d < 0 || u < a) return !1;
		var f = -(l + Or(d));
		return 0 <= f && f <= t.maxFraction * u && (f /= u, e.fraction = f, e.normal = m.add(o, m.mulNumVec2(f, c)), e.normal.normalize(), !0);
	}, n.prototype.computeAABB = function(e, t, n) {
		var r = B(Ar, t, this.m_p);
		M(e.lowerBound, r.x - this.m_radius, r.y - this.m_radius), M(e.upperBound, r.x + this.m_radius, r.y + this.m_radius);
	}, n.prototype.computeMass = function(e, t) {
		e.mass = t * kr * this.m_radius * this.m_radius, N(e.center, this.m_p), e.I = e.mass * (.5 * this.m_radius * this.m_radius + ge(this.m_p));
	}, n.prototype.computeDistanceProxy = function(e) {
		e.m_vertices[0] = this.m_p, e.m_vertices.length = 1, e.m_count = 1, e.m_radius = this.m_radius;
	}, n.TYPE = "circle", n;
})(Ve), Mr = Math.abs, Nr = Math.PI, Pr = {
	frequencyHz: 0,
	dampingRatio: 0
}, Fr = (function(e) {
	t(i, e);
	function i(t, n, a, o, s) {
		var c = this;
		if (!(c instanceof i)) return new i(t, n, a, o, s);
		if (a && o && "m_type" in o && "x" in a && "y" in a) {
			var l = a;
			a = o, o = l;
		}
		return t = r(t, Pr), c = e.call(this, t, n, a) || this, n = c.m_bodyA, a = c.m_bodyB, c.m_type = i.TYPE, c.m_localAnchorA = m.clone(o ? n.getLocalPoint(o) : t.localAnchorA || m.zero()), c.m_localAnchorB = m.clone(s ? a.getLocalPoint(s) : t.localAnchorB || m.zero()), c.m_length = Number.isFinite(t.length) ? t.length : m.distance(n.getWorldPoint(c.m_localAnchorA), a.getWorldPoint(c.m_localAnchorB)), c.m_frequencyHz = t.frequencyHz, c.m_dampingRatio = t.dampingRatio, c.m_impulse = 0, c.m_gamma = 0, c.m_bias = 0, c;
	}
	return i.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			frequencyHz: this.m_frequencyHz,
			dampingRatio: this.m_dampingRatio,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			length: this.m_length
		};
	}, i._deserialize = function(e, t, r) {
		return e = n({}, e), e.bodyA = r(H, e.bodyA, t), e.bodyB = r(H, e.bodyB, t), new i(e);
	}, i.prototype._reset = function(e) {
		e.anchorA ? this.m_localAnchorA.setVec2(this.m_bodyA.getLocalPoint(e.anchorA)) : e.localAnchorA && this.m_localAnchorA.setVec2(e.localAnchorA), e.anchorB ? this.m_localAnchorB.setVec2(this.m_bodyB.getLocalPoint(e.anchorB)) : e.localAnchorB && this.m_localAnchorB.setVec2(e.localAnchorB), e.length > 0 ? this.m_length = +e.length : e.length < 0 || (e.anchorA || e.anchorA || e.anchorA || e.anchorA) && (this.m_length = m.distance(this.m_bodyA.getWorldPoint(this.m_localAnchorA), this.m_bodyB.getWorldPoint(this.m_localAnchorB))), Number.isFinite(e.frequencyHz) && (this.m_frequencyHz = e.frequencyHz), Number.isFinite(e.dampingRatio) && (this.m_dampingRatio = e.dampingRatio);
	}, i.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	}, i.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	}, i.prototype.setLength = function(e) {
		this.m_length = e;
	}, i.prototype.getLength = function() {
		return this.m_length;
	}, i.prototype.setFrequency = function(e) {
		this.m_frequencyHz = e;
	}, i.prototype.getFrequency = function() {
		return this.m_frequencyHz;
	}, i.prototype.setDampingRatio = function(e) {
		this.m_dampingRatio = e;
	}, i.prototype.getDampingRatio = function() {
		return this.m_dampingRatio;
	}, i.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	}, i.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	}, i.prototype.getReactionForce = function(e) {
		return m.mulNumVec2(this.m_impulse, this.m_u).mul(e);
	}, i.prototype.getReactionTorque = function(e) {
		return 0;
	}, i.prototype.initVelocityConstraints = function(e) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter, this.m_localCenterB = this.m_bodyB.m_sweep.localCenter, this.m_invMassA = this.m_bodyA.m_invMass, this.m_invMassB = this.m_bodyB.m_invMass, this.m_invIA = this.m_bodyA.m_invI, this.m_invIB = this.m_bodyB.m_invI;
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyA.c_velocity.v, i = this.m_bodyA.c_velocity.w, a = this.m_bodyB.c_position.c, o = this.m_bodyB.c_position.a, s = this.m_bodyB.c_velocity.v, c = this.m_bodyB.c_velocity.w, l = V.neo(n), u = V.neo(o);
		this.m_rA = V.mulVec2(l, m.sub(this.m_localAnchorA, this.m_localCenterA)), this.m_rB = V.mulVec2(u, m.sub(this.m_localAnchorB, this.m_localCenterB)), this.m_u = m.sub(m.add(a, this.m_rB), m.add(t, this.m_rA));
		var d = this.m_u.length();
		d > b.linearSlop ? this.m_u.mul(1 / d) : this.m_u.setNum(0, 0);
		var f = m.crossVec2Vec2(this.m_rA, this.m_u), p = m.crossVec2Vec2(this.m_rB, this.m_u), h = this.m_invMassA + this.m_invIA * f * f + this.m_invMassB + this.m_invIB * p * p;
		if (this.m_mass = h == 0 ? 0 : 1 / h, this.m_frequencyHz > 0) {
			var g = d - this.m_length, _ = 2 * Nr * this.m_frequencyHz, v = 2 * this.m_mass * this.m_dampingRatio * _, y = this.m_mass * _ * _, x = e.dt;
			this.m_gamma = x * (v + x * y), this.m_gamma = this.m_gamma == 0 ? 0 : 1 / this.m_gamma, this.m_bias = g * x * y * this.m_gamma, h += this.m_gamma, this.m_mass = h == 0 ? 0 : 1 / h;
		} else this.m_gamma = 0, this.m_bias = 0;
		if (e.warmStarting) {
			this.m_impulse *= e.dtRatio;
			var S = m.mulNumVec2(this.m_impulse, this.m_u);
			r.subMul(this.m_invMassA, S), i -= this.m_invIA * m.crossVec2Vec2(this.m_rA, S), s.addMul(this.m_invMassB, S), c += this.m_invIB * m.crossVec2Vec2(this.m_rB, S);
		} else this.m_impulse = 0;
		this.m_bodyA.c_velocity.v.setVec2(r), this.m_bodyA.c_velocity.w = i, this.m_bodyB.c_velocity.v.setVec2(s), this.m_bodyB.c_velocity.w = c;
	}, i.prototype.solveVelocityConstraints = function(e) {
		var t = this.m_bodyA.c_velocity.v, n = this.m_bodyA.c_velocity.w, r = this.m_bodyB.c_velocity.v, i = this.m_bodyB.c_velocity.w, a = m.add(t, m.crossNumVec2(n, this.m_rA)), o = m.add(r, m.crossNumVec2(i, this.m_rB)), s = m.dot(this.m_u, o) - m.dot(this.m_u, a), c = -this.m_mass * (s + this.m_bias + this.m_gamma * this.m_impulse);
		this.m_impulse += c;
		var l = m.mulNumVec2(c, this.m_u);
		t.subMul(this.m_invMassA, l), n -= this.m_invIA * m.crossVec2Vec2(this.m_rA, l), r.addMul(this.m_invMassB, l), i += this.m_invIB * m.crossVec2Vec2(this.m_rB, l), this.m_bodyA.c_velocity.v.setVec2(t), this.m_bodyA.c_velocity.w = n, this.m_bodyB.c_velocity.v.setVec2(r), this.m_bodyB.c_velocity.w = i;
	}, i.prototype.solvePositionConstraints = function(e) {
		if (this.m_frequencyHz > 0) return !0;
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyB.c_position.c, i = this.m_bodyB.c_position.a, a = V.neo(n), o = V.neo(i), s = V.mulSub(a, this.m_localAnchorA, this.m_localCenterA), l = V.mulSub(o, this.m_localAnchorB, this.m_localCenterB), u = m.sub(m.add(r, l), m.add(t, s)), d = c(u.normalize() - this.m_length, -b.maxLinearCorrection, b.maxLinearCorrection), f = -this.m_mass * d, p = m.mulNumVec2(f, u);
		return t.subMul(this.m_invMassA, p), n -= this.m_invIA * m.crossVec2Vec2(s, p), r.addMul(this.m_invMassB, p), i += this.m_invIB * m.crossVec2Vec2(l, p), this.m_bodyA.c_position.c.setVec2(t), this.m_bodyA.c_position.a = n, this.m_bodyB.c_position.c.setVec2(r), this.m_bodyB.c_position.a = i, Mr(d) < b.linearSlop;
	}, i.TYPE = "distance-joint", i;
})(it), Ir = {
	maxForce: 0,
	maxTorque: 0
}, Lr = (function(e) {
	t(i, e);
	function i(t, n, a, o) {
		var s = this;
		return s instanceof i ? (t = r(t, Ir), s = e.call(this, t, n, a) || this, n = s.m_bodyA, a = s.m_bodyB, s.m_type = i.TYPE, s.m_localAnchorA = m.clone(o ? n.getLocalPoint(o) : t.localAnchorA || m.zero()), s.m_localAnchorB = m.clone(o ? a.getLocalPoint(o) : t.localAnchorB || m.zero()), s.m_linearImpulse = m.zero(), s.m_angularImpulse = 0, s.m_maxForce = t.maxForce, s.m_maxTorque = t.maxTorque, s) : new i(t, n, a, o);
	}
	return i.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			maxForce: this.m_maxForce,
			maxTorque: this.m_maxTorque,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB
		};
	}, i._deserialize = function(e, t, r) {
		return e = n({}, e), e.bodyA = r(H, e.bodyA, t), e.bodyB = r(H, e.bodyB, t), new i(e);
	}, i.prototype._reset = function(e) {
		e.anchorA ? this.m_localAnchorA.setVec2(this.m_bodyA.getLocalPoint(e.anchorA)) : e.localAnchorA && this.m_localAnchorA.setVec2(e.localAnchorA), e.anchorB ? this.m_localAnchorB.setVec2(this.m_bodyB.getLocalPoint(e.anchorB)) : e.localAnchorB && this.m_localAnchorB.setVec2(e.localAnchorB), Number.isFinite(e.maxForce) && (this.m_maxForce = e.maxForce), Number.isFinite(e.maxTorque) && (this.m_maxTorque = e.maxTorque);
	}, i.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	}, i.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	}, i.prototype.setMaxForce = function(e) {
		this.m_maxForce = e;
	}, i.prototype.getMaxForce = function() {
		return this.m_maxForce;
	}, i.prototype.setMaxTorque = function(e) {
		this.m_maxTorque = e;
	}, i.prototype.getMaxTorque = function() {
		return this.m_maxTorque;
	}, i.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	}, i.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	}, i.prototype.getReactionForce = function(e) {
		return m.mulNumVec2(e, this.m_linearImpulse);
	}, i.prototype.getReactionTorque = function(e) {
		return e * this.m_angularImpulse;
	}, i.prototype.initVelocityConstraints = function(e) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter, this.m_localCenterB = this.m_bodyB.m_sweep.localCenter, this.m_invMassA = this.m_bodyA.m_invMass, this.m_invMassB = this.m_bodyB.m_invMass, this.m_invIA = this.m_bodyA.m_invI, this.m_invIB = this.m_bodyB.m_invI;
		var t = this.m_bodyA.c_position.a, n = this.m_bodyA.c_velocity.v, r = this.m_bodyA.c_velocity.w, i = this.m_bodyB.c_position.a, a = this.m_bodyB.c_velocity.v, o = this.m_bodyB.c_velocity.w, s = V.neo(t), c = V.neo(i);
		this.m_rA = V.mulVec2(s, m.sub(this.m_localAnchorA, this.m_localCenterA)), this.m_rB = V.mulVec2(c, m.sub(this.m_localAnchorB, this.m_localCenterB));
		var l = this.m_invMassA, u = this.m_invMassB, d = this.m_invIA, f = this.m_invIB, p = new un();
		if (p.ex.x = l + u + d * this.m_rA.y * this.m_rA.y + f * this.m_rB.y * this.m_rB.y, p.ex.y = -d * this.m_rA.x * this.m_rA.y - f * this.m_rB.x * this.m_rB.y, p.ey.x = p.ex.y, p.ey.y = l + u + d * this.m_rA.x * this.m_rA.x + f * this.m_rB.x * this.m_rB.x, this.m_linearMass = p.getInverse(), this.m_angularMass = d + f, this.m_angularMass > 0 && (this.m_angularMass = 1 / this.m_angularMass), e.warmStarting) {
			this.m_linearImpulse.mul(e.dtRatio), this.m_angularImpulse *= e.dtRatio;
			var h = m.neo(this.m_linearImpulse.x, this.m_linearImpulse.y);
			n.subMul(l, h), r -= d * (m.crossVec2Vec2(this.m_rA, h) + this.m_angularImpulse), a.addMul(u, h), o += f * (m.crossVec2Vec2(this.m_rB, h) + this.m_angularImpulse);
		} else this.m_linearImpulse.setZero(), this.m_angularImpulse = 0;
		this.m_bodyA.c_velocity.v = n, this.m_bodyA.c_velocity.w = r, this.m_bodyB.c_velocity.v = a, this.m_bodyB.c_velocity.w = o;
	}, i.prototype.solveVelocityConstraints = function(e) {
		var t = this.m_bodyA.c_velocity.v, n = this.m_bodyA.c_velocity.w, r = this.m_bodyB.c_velocity.v, i = this.m_bodyB.c_velocity.w, a = this.m_invMassA, o = this.m_invMassB, s = this.m_invIA, l = this.m_invIB, u = e.dt, d = i - n, f = -this.m_angularMass * d, p = this.m_angularImpulse, h = u * this.m_maxTorque;
		this.m_angularImpulse = c(this.m_angularImpulse + f, -h, h), f = this.m_angularImpulse - p, n -= s * f, i += l * f;
		var d = m.sub(m.add(r, m.crossNumVec2(i, this.m_rB)), m.add(t, m.crossNumVec2(n, this.m_rA))), f = m.neg(un.mulVec2(this.m_linearMass, d)), p = this.m_linearImpulse;
		this.m_linearImpulse.add(f);
		var h = u * this.m_maxForce;
		this.m_linearImpulse.lengthSquared() > h * h && (this.m_linearImpulse.normalize(), this.m_linearImpulse.mul(h)), f = m.sub(this.m_linearImpulse, p), t.subMul(a, f), n -= s * m.crossVec2Vec2(this.m_rA, f), r.addMul(o, f), i += l * m.crossVec2Vec2(this.m_rB, f), this.m_bodyA.c_velocity.v = t, this.m_bodyA.c_velocity.w = n, this.m_bodyB.c_velocity.v = r, this.m_bodyB.c_velocity.w = i;
	}, i.prototype.solvePositionConstraints = function(e) {
		return !0;
	}, i.TYPE = "friction-joint", i;
})(it), Rr = (function() {
	function e(e, t, n) {
		typeof e == "object" && e ? (this.ex = J.clone(e), this.ey = J.clone(t), this.ez = J.clone(n)) : (this.ex = J.zero(), this.ey = J.zero(), this.ez = J.zero());
	}
	return e.prototype.toString = function() {
		return JSON.stringify(this);
	}, e.isValid = function(e) {
		return e != null && J.isValid(e.ex) && J.isValid(e.ey) && J.isValid(e.ez);
	}, e.assert = function(e) {}, e.prototype.setZero = function() {
		return this.ex.setZero(), this.ey.setZero(), this.ez.setZero(), this;
	}, e.prototype.solve33 = function(e) {
		var t = this.ey.y * this.ez.z - this.ey.z * this.ez.y, n = this.ey.z * this.ez.x - this.ey.x * this.ez.z, r = this.ey.x * this.ez.y - this.ey.y * this.ez.x, i = this.ex.x * t + this.ex.y * n + this.ex.z * r;
		i !== 0 && (i = 1 / i);
		var a = new J();
		return t = this.ey.y * this.ez.z - this.ey.z * this.ez.y, n = this.ey.z * this.ez.x - this.ey.x * this.ez.z, r = this.ey.x * this.ez.y - this.ey.y * this.ez.x, a.x = i * (e.x * t + e.y * n + e.z * r), t = e.y * this.ez.z - e.z * this.ez.y, n = e.z * this.ez.x - e.x * this.ez.z, r = e.x * this.ez.y - e.y * this.ez.x, a.y = i * (this.ex.x * t + this.ex.y * n + this.ex.z * r), t = this.ey.y * e.z - this.ey.z * e.y, n = this.ey.z * e.x - this.ey.x * e.z, r = this.ey.x * e.y - this.ey.y * e.x, a.z = i * (this.ex.x * t + this.ex.y * n + this.ex.z * r), a;
	}, e.prototype.solve22 = function(e) {
		var t = this.ex.x, n = this.ey.x, r = this.ex.y, i = this.ey.y, a = t * i - n * r;
		a !== 0 && (a = 1 / a);
		var o = m.zero();
		return o.x = a * (i * e.x - n * e.y), o.y = a * (t * e.y - r * e.x), o;
	}, e.prototype.getInverse22 = function(e) {
		var t = this.ex.x, n = this.ey.x, r = this.ex.y, i = this.ey.y, a = t * i - n * r;
		a !== 0 && (a = 1 / a), e.ex.x = a * i, e.ey.x = -a * n, e.ex.z = 0, e.ex.y = -a * r, e.ey.y = a * t, e.ey.z = 0, e.ez.x = 0, e.ez.y = 0, e.ez.z = 0;
	}, e.prototype.getSymInverse33 = function(e) {
		var t = J.dot(this.ex, J.cross(this.ey, this.ez));
		t !== 0 && (t = 1 / t);
		var n = this.ex.x, r = this.ey.x, i = this.ez.x, a = this.ey.y, o = this.ez.y, s = this.ez.z;
		e.ex.x = t * (a * s - o * o), e.ex.y = t * (i * o - r * s), e.ex.z = t * (r * o - i * a), e.ey.x = e.ex.y, e.ey.y = t * (n * s - i * i), e.ey.z = t * (i * r - n * o), e.ez.x = e.ex.z, e.ez.y = e.ey.z, e.ez.z = t * (n * a - r * r);
	}, e.mul = function(e, t) {
		if (t && "z" in t && "y" in t && "x" in t) {
			var n = e.ex.x * t.x + e.ey.x * t.y + e.ez.x * t.z, r = e.ex.y * t.x + e.ey.y * t.y + e.ez.y * t.z;
			return new J(n, r, e.ex.z * t.x + e.ey.z * t.y + e.ez.z * t.z);
		}
		if (t && "y" in t && "x" in t) {
			var n = e.ex.x * t.x + e.ey.x * t.y, r = e.ex.y * t.x + e.ey.y * t.y;
			return m.neo(n, r);
		}
	}, e.mulVec3 = function(e, t) {
		return new J(e.ex.x * t.x + e.ey.x * t.y + e.ez.x * t.z, e.ex.y * t.x + e.ey.y * t.y + e.ez.y * t.z, e.ex.z * t.x + e.ey.z * t.y + e.ez.z * t.z);
	}, e.mulVec2 = function(e, t) {
		var n = e.ex.x * t.x + e.ey.x * t.y, r = e.ex.y * t.x + e.ey.y * t.y;
		return m.neo(n, r);
	}, e.add = function(t, n) {
		return new e(J.add(t.ex, n.ex), J.add(t.ey, n.ey), J.add(t.ez, n.ez));
	}, e;
})(), zr = Math.abs, Br;
(function(e) {
	e[e.inactiveLimit = 0] = "inactiveLimit", e[e.atLowerLimit = 1] = "atLowerLimit", e[e.atUpperLimit = 2] = "atUpperLimit", e[e.equalLimits = 3] = "equalLimits";
})(Br ||= {});
var Vr = {
	lowerAngle: 0,
	upperAngle: 0,
	maxMotorTorque: 0,
	motorSpeed: 0,
	enableLimit: !1,
	enableMotor: !1
}, Hr = (function(e) {
	t(r, e);
	function r(t, n, i, a) {
		var o = this;
		return o instanceof r ? (t ??= {}, o = e.call(this, t, n, i) || this, n = o.m_bodyA, i = o.m_bodyB, o.m_mass = new Rr(), o.m_limitState = Br.inactiveLimit, o.m_type = r.TYPE, m.isValid(a) ? o.m_localAnchorA = n.getLocalPoint(a) : m.isValid(t.localAnchorA) ? o.m_localAnchorA = m.clone(t.localAnchorA) : o.m_localAnchorA = m.zero(), m.isValid(a) ? o.m_localAnchorB = i.getLocalPoint(a) : m.isValid(t.localAnchorB) ? o.m_localAnchorB = m.clone(t.localAnchorB) : o.m_localAnchorB = m.zero(), Number.isFinite(t.referenceAngle) ? o.m_referenceAngle = t.referenceAngle : o.m_referenceAngle = i.getAngle() - n.getAngle(), o.m_impulse = new J(), o.m_motorImpulse = 0, o.m_lowerAngle = t.lowerAngle ?? Vr.lowerAngle, o.m_upperAngle = t.upperAngle ?? Vr.upperAngle, o.m_maxMotorTorque = t.maxMotorTorque ?? Vr.maxMotorTorque, o.m_motorSpeed = t.motorSpeed ?? Vr.motorSpeed, o.m_enableLimit = t.enableLimit ?? Vr.enableLimit, o.m_enableMotor = t.enableMotor ?? Vr.enableMotor, o) : new r(t, n, i, a);
	}
	return r.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			lowerAngle: this.m_lowerAngle,
			upperAngle: this.m_upperAngle,
			maxMotorTorque: this.m_maxMotorTorque,
			motorSpeed: this.m_motorSpeed,
			enableLimit: this.m_enableLimit,
			enableMotor: this.m_enableMotor,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			referenceAngle: this.m_referenceAngle
		};
	}, r._deserialize = function(e, t, i) {
		return e = n({}, e), e.bodyA = i(H, e.bodyA, t), e.bodyB = i(H, e.bodyB, t), new r(e);
	}, r.prototype._reset = function(e) {
		e.anchorA ? this.m_localAnchorA.setVec2(this.m_bodyA.getLocalPoint(e.anchorA)) : e.localAnchorA && this.m_localAnchorA.setVec2(e.localAnchorA), e.anchorB ? this.m_localAnchorB.setVec2(this.m_bodyB.getLocalPoint(e.anchorB)) : e.localAnchorB && this.m_localAnchorB.setVec2(e.localAnchorB), Number.isFinite(e.referenceAngle) && (this.m_referenceAngle = e.referenceAngle), e.enableLimit !== void 0 && (this.m_enableLimit = e.enableLimit), Number.isFinite(e.lowerAngle) && (this.m_lowerAngle = e.lowerAngle), Number.isFinite(e.upperAngle) && (this.m_upperAngle = e.upperAngle), Number.isFinite(e.maxMotorTorque) && (this.m_maxMotorTorque = e.maxMotorTorque), Number.isFinite(e.motorSpeed) && (this.m_motorSpeed = e.motorSpeed), e.enableMotor !== void 0 && (this.m_enableMotor = e.enableMotor);
	}, r.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	}, r.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	}, r.prototype.getReferenceAngle = function() {
		return this.m_referenceAngle;
	}, r.prototype.getJointAngle = function() {
		var e = this.m_bodyA;
		return this.m_bodyB.m_sweep.a - e.m_sweep.a - this.m_referenceAngle;
	}, r.prototype.getJointSpeed = function() {
		var e = this.m_bodyA;
		return this.m_bodyB.m_angularVelocity - e.m_angularVelocity;
	}, r.prototype.isMotorEnabled = function() {
		return this.m_enableMotor;
	}, r.prototype.enableMotor = function(e) {
		e != this.m_enableMotor && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_enableMotor = e);
	}, r.prototype.getMotorTorque = function(e) {
		return e * this.m_motorImpulse;
	}, r.prototype.setMotorSpeed = function(e) {
		e != this.m_motorSpeed && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_motorSpeed = e);
	}, r.prototype.getMotorSpeed = function() {
		return this.m_motorSpeed;
	}, r.prototype.setMaxMotorTorque = function(e) {
		e != this.m_maxMotorTorque && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_maxMotorTorque = e);
	}, r.prototype.getMaxMotorTorque = function() {
		return this.m_maxMotorTorque;
	}, r.prototype.isLimitEnabled = function() {
		return this.m_enableLimit;
	}, r.prototype.enableLimit = function(e) {
		e != this.m_enableLimit && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_enableLimit = e, this.m_impulse.z = 0);
	}, r.prototype.getLowerLimit = function() {
		return this.m_lowerAngle;
	}, r.prototype.getUpperLimit = function() {
		return this.m_upperAngle;
	}, r.prototype.setLimits = function(e, t) {
		(e != this.m_lowerAngle || t != this.m_upperAngle) && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_impulse.z = 0, this.m_lowerAngle = e, this.m_upperAngle = t);
	}, r.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	}, r.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	}, r.prototype.getReactionForce = function(e) {
		return m.neo(this.m_impulse.x, this.m_impulse.y).mul(e);
	}, r.prototype.getReactionTorque = function(e) {
		return e * this.m_impulse.z;
	}, r.prototype.initVelocityConstraints = function(e) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter, this.m_localCenterB = this.m_bodyB.m_sweep.localCenter, this.m_invMassA = this.m_bodyA.m_invMass, this.m_invMassB = this.m_bodyB.m_invMass, this.m_invIA = this.m_bodyA.m_invI, this.m_invIB = this.m_bodyB.m_invI;
		var t = this.m_bodyA.c_position.a, n = this.m_bodyA.c_velocity.v, r = this.m_bodyA.c_velocity.w, i = this.m_bodyB.c_position.a, a = this.m_bodyB.c_velocity.v, o = this.m_bodyB.c_velocity.w, s = V.neo(t), c = V.neo(i);
		this.m_rA = V.mulVec2(s, m.sub(this.m_localAnchorA, this.m_localCenterA)), this.m_rB = V.mulVec2(c, m.sub(this.m_localAnchorB, this.m_localCenterB));
		var l = this.m_invMassA, u = this.m_invMassB, d = this.m_invIA, f = this.m_invIB, p = d + f === 0;
		if (this.m_mass.ex.x = l + u + this.m_rA.y * this.m_rA.y * d + this.m_rB.y * this.m_rB.y * f, this.m_mass.ey.x = -this.m_rA.y * this.m_rA.x * d - this.m_rB.y * this.m_rB.x * f, this.m_mass.ez.x = -this.m_rA.y * d - this.m_rB.y * f, this.m_mass.ex.y = this.m_mass.ey.x, this.m_mass.ey.y = l + u + this.m_rA.x * this.m_rA.x * d + this.m_rB.x * this.m_rB.x * f, this.m_mass.ez.y = this.m_rA.x * d + this.m_rB.x * f, this.m_mass.ex.z = this.m_mass.ez.x, this.m_mass.ey.z = this.m_mass.ez.y, this.m_mass.ez.z = d + f, this.m_motorMass = d + f, this.m_motorMass > 0 && (this.m_motorMass = 1 / this.m_motorMass), (this.m_enableMotor == 0 || p) && (this.m_motorImpulse = 0), this.m_enableLimit && p == 0) {
			var h = i - t - this.m_referenceAngle;
			zr(this.m_upperAngle - this.m_lowerAngle) < 2 * b.angularSlop ? this.m_limitState = Br.equalLimits : h <= this.m_lowerAngle ? (this.m_limitState != Br.atLowerLimit && (this.m_impulse.z = 0), this.m_limitState = Br.atLowerLimit) : h >= this.m_upperAngle ? (this.m_limitState != Br.atUpperLimit && (this.m_impulse.z = 0), this.m_limitState = Br.atUpperLimit) : (this.m_limitState = Br.inactiveLimit, this.m_impulse.z = 0);
		} else this.m_limitState = Br.inactiveLimit;
		if (e.warmStarting) {
			this.m_impulse.mul(e.dtRatio), this.m_motorImpulse *= e.dtRatio;
			var g = m.neo(this.m_impulse.x, this.m_impulse.y);
			n.subMul(l, g), r -= d * (m.crossVec2Vec2(this.m_rA, g) + this.m_motorImpulse + this.m_impulse.z), a.addMul(u, g), o += f * (m.crossVec2Vec2(this.m_rB, g) + this.m_motorImpulse + this.m_impulse.z);
		} else this.m_impulse.setZero(), this.m_motorImpulse = 0;
		this.m_bodyA.c_velocity.v = n, this.m_bodyA.c_velocity.w = r, this.m_bodyB.c_velocity.v = a, this.m_bodyB.c_velocity.w = o;
	}, r.prototype.solveVelocityConstraints = function(e) {
		var t = this.m_bodyA.c_velocity.v, n = this.m_bodyA.c_velocity.w, r = this.m_bodyB.c_velocity.v, i = this.m_bodyB.c_velocity.w, a = this.m_invMassA, o = this.m_invMassB, s = this.m_invIA, l = this.m_invIB, u = s + l === 0;
		if (this.m_enableMotor && this.m_limitState != Br.equalLimits && u == 0) {
			var d = i - n - this.m_motorSpeed, f = -this.m_motorMass * d, p = this.m_motorImpulse, h = e.dt * this.m_maxMotorTorque;
			this.m_motorImpulse = c(this.m_motorImpulse + f, -h, h), f = this.m_motorImpulse - p, n -= s * f, i += l * f;
		}
		if (this.m_enableLimit && this.m_limitState != Br.inactiveLimit && u == 0) {
			var g = m.zero();
			g.addCombine(1, r, 1, m.crossNumVec2(i, this.m_rB)), g.subCombine(1, t, 1, m.crossNumVec2(n, this.m_rA));
			var _ = i - n, d = new J(g.x, g.y, _), f = J.neg(this.m_mass.solve33(d));
			if (this.m_limitState == Br.equalLimits) this.m_impulse.add(f);
			else if (this.m_limitState == Br.atLowerLimit) {
				var v = this.m_impulse.z + f.z;
				if (v < 0) {
					var y = m.combine(-1, g, this.m_impulse.z, m.neo(this.m_mass.ez.x, this.m_mass.ez.y)), b = this.m_mass.solve22(y);
					f.x = b.x, f.y = b.y, f.z = -this.m_impulse.z, this.m_impulse.x += b.x, this.m_impulse.y += b.y, this.m_impulse.z = 0;
				} else this.m_impulse.add(f);
			} else if (this.m_limitState == Br.atUpperLimit) {
				var v = this.m_impulse.z + f.z;
				if (v > 0) {
					var y = m.combine(-1, g, this.m_impulse.z, m.neo(this.m_mass.ez.x, this.m_mass.ez.y)), b = this.m_mass.solve22(y);
					f.x = b.x, f.y = b.y, f.z = -this.m_impulse.z, this.m_impulse.x += b.x, this.m_impulse.y += b.y, this.m_impulse.z = 0;
				} else this.m_impulse.add(f);
			}
			var x = m.neo(f.x, f.y);
			t.subMul(a, x), n -= s * (m.crossVec2Vec2(this.m_rA, x) + f.z), r.addMul(o, x), i += l * (m.crossVec2Vec2(this.m_rB, x) + f.z);
		} else {
			var d = m.zero();
			d.addCombine(1, r, 1, m.crossNumVec2(i, this.m_rB)), d.subCombine(1, t, 1, m.crossNumVec2(n, this.m_rA));
			var f = this.m_mass.solve22(m.neg(d));
			this.m_impulse.x += f.x, this.m_impulse.y += f.y, t.subMul(a, f), n -= s * m.crossVec2Vec2(this.m_rA, f), r.addMul(o, f), i += l * m.crossVec2Vec2(this.m_rB, f);
		}
		this.m_bodyA.c_velocity.v = t, this.m_bodyA.c_velocity.w = n, this.m_bodyB.c_velocity.v = r, this.m_bodyB.c_velocity.w = i;
	}, r.prototype.solvePositionConstraints = function(e) {
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyB.c_position.c, i = this.m_bodyB.c_position.a, a = V.neo(n), o = V.neo(i), s = 0, l = 0, u = this.m_invIA + this.m_invIB == 0;
		if (this.m_enableLimit && this.m_limitState != Br.inactiveLimit && u == 0) {
			var d = i - n - this.m_referenceAngle, f = 0;
			if (this.m_limitState == Br.equalLimits) {
				var p = c(d - this.m_lowerAngle, -b.maxAngularCorrection, b.maxAngularCorrection);
				f = -this.m_motorMass * p, s = zr(p);
			} else if (this.m_limitState == Br.atLowerLimit) {
				var p = d - this.m_lowerAngle;
				s = -p, p = c(p + b.angularSlop, -b.maxAngularCorrection, 0), f = -this.m_motorMass * p;
			} else if (this.m_limitState == Br.atUpperLimit) {
				var p = d - this.m_upperAngle;
				s = p, p = c(p - b.angularSlop, 0, b.maxAngularCorrection), f = -this.m_motorMass * p;
			}
			n -= this.m_invIA * f, i += this.m_invIB * f;
		}
		a.setAngle(n), o.setAngle(i);
		var h = V.mulVec2(a, m.sub(this.m_localAnchorA, this.m_localCenterA)), g = V.mulVec2(o, m.sub(this.m_localAnchorB, this.m_localCenterB)), p = m.zero();
		p.addCombine(1, r, 1, g), p.subCombine(1, t, 1, h), l = p.length();
		var _ = this.m_invMassA, v = this.m_invMassB, y = this.m_invIA, x = this.m_invIB, S = new un();
		S.ex.x = _ + v + y * h.y * h.y + x * g.y * g.y, S.ex.y = -y * h.x * h.y - x * g.x * g.y, S.ey.x = S.ex.y, S.ey.y = _ + v + y * h.x * h.x + x * g.x * g.x;
		var C = m.neg(S.solve(p));
		return t.subMul(_, C), n -= y * m.crossVec2Vec2(h, C), r.addMul(v, C), i += x * m.crossVec2Vec2(g, C), this.m_bodyA.c_position.c.setVec2(t), this.m_bodyA.c_position.a = n, this.m_bodyB.c_position.c.setVec2(r), this.m_bodyB.c_position.a = i, l <= b.linearSlop && s <= b.angularSlop;
	}, r.TYPE = "revolute-joint", r;
})(it), Ur = Math.abs, Wr = Math.max, Gr = Math.min, Kr;
(function(e) {
	e[e.inactiveLimit = 0] = "inactiveLimit", e[e.atLowerLimit = 1] = "atLowerLimit", e[e.atUpperLimit = 2] = "atUpperLimit", e[e.equalLimits = 3] = "equalLimits";
})(Kr ||= {});
var qr = {
	enableLimit: !1,
	lowerTranslation: 0,
	upperTranslation: 0,
	enableMotor: !1,
	maxMotorForce: 0,
	motorSpeed: 0
}, Jr = (function(e) {
	t(i, e);
	function i(t, n, a, o, s) {
		var c = this;
		return c instanceof i ? (t = r(t, qr), c = e.call(this, t, n, a) || this, n = c.m_bodyA, a = c.m_bodyB, c.m_type = i.TYPE, c.m_localAnchorA = m.clone(o ? n.getLocalPoint(o) : t.localAnchorA || m.zero()), c.m_localAnchorB = m.clone(o ? a.getLocalPoint(o) : t.localAnchorB || m.zero()), c.m_localXAxisA = m.clone(s ? n.getLocalVector(s) : t.localAxisA || m.neo(1, 0)), c.m_localXAxisA.normalize(), c.m_localYAxisA = m.crossNumVec2(1, c.m_localXAxisA), c.m_referenceAngle = Number.isFinite(t.referenceAngle) ? t.referenceAngle : a.getAngle() - n.getAngle(), c.m_impulse = new J(), c.m_motorMass = 0, c.m_motorImpulse = 0, c.m_lowerTranslation = t.lowerTranslation, c.m_upperTranslation = t.upperTranslation, c.m_maxMotorForce = t.maxMotorForce, c.m_motorSpeed = t.motorSpeed, c.m_enableLimit = t.enableLimit, c.m_enableMotor = t.enableMotor, c.m_limitState = Kr.inactiveLimit, c.m_axis = m.zero(), c.m_perp = m.zero(), c.m_K = new Rr(), c) : new i(t, n, a, o, s);
	}
	return i.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			lowerTranslation: this.m_lowerTranslation,
			upperTranslation: this.m_upperTranslation,
			maxMotorForce: this.m_maxMotorForce,
			motorSpeed: this.m_motorSpeed,
			enableLimit: this.m_enableLimit,
			enableMotor: this.m_enableMotor,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			localAxisA: this.m_localXAxisA,
			referenceAngle: this.m_referenceAngle
		};
	}, i._deserialize = function(e, t, r) {
		return e = n({}, e), e.bodyA = r(H, e.bodyA, t), e.bodyB = r(H, e.bodyB, t), e.localAxisA = m.clone(e.localAxisA), new i(e);
	}, i.prototype._reset = function(e) {
		e.anchorA ? this.m_localAnchorA.setVec2(this.m_bodyA.getLocalPoint(e.anchorA)) : e.localAnchorA && this.m_localAnchorA.setVec2(e.localAnchorA), e.anchorB ? this.m_localAnchorB.setVec2(this.m_bodyB.getLocalPoint(e.anchorB)) : e.localAnchorB && this.m_localAnchorB.setVec2(e.localAnchorB), e.localAxisA && (this.m_localXAxisA.setVec2(e.localAxisA), this.m_localYAxisA.setVec2(m.crossNumVec2(1, e.localAxisA))), Number.isFinite(e.referenceAngle) && (this.m_referenceAngle = e.referenceAngle), e.enableLimit !== void 0 && (this.m_enableLimit = !!e.enableLimit), Number.isFinite(e.lowerTranslation) && (this.m_lowerTranslation = e.lowerTranslation), Number.isFinite(e.upperTranslation) && (this.m_upperTranslation = e.upperTranslation), e.enableMotor !== void 0 && (this.m_enableMotor = !!e.enableMotor), Number.isFinite(e.maxMotorForce) && (this.m_maxMotorForce = e.maxMotorForce), Number.isFinite(e.motorSpeed) && (this.m_motorSpeed = e.motorSpeed);
	}, i.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	}, i.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	}, i.prototype.getLocalAxisA = function() {
		return this.m_localXAxisA;
	}, i.prototype.getReferenceAngle = function() {
		return this.m_referenceAngle;
	}, i.prototype.getJointTranslation = function() {
		var e = this.m_bodyA.getWorldPoint(this.m_localAnchorA), t = this.m_bodyB.getWorldPoint(this.m_localAnchorB), n = m.sub(t, e), r = this.m_bodyA.getWorldVector(this.m_localXAxisA);
		return m.dot(n, r);
	}, i.prototype.getJointSpeed = function() {
		var e = this.m_bodyA, t = this.m_bodyB, n = V.mulVec2(e.m_xf.q, m.sub(this.m_localAnchorA, e.m_sweep.localCenter)), r = V.mulVec2(t.m_xf.q, m.sub(this.m_localAnchorB, t.m_sweep.localCenter)), i = m.add(e.m_sweep.c, n), a = m.add(t.m_sweep.c, r), o = m.sub(a, i), s = V.mulVec2(e.m_xf.q, this.m_localXAxisA), c = e.m_linearVelocity, l = t.m_linearVelocity, u = e.m_angularVelocity, d = t.m_angularVelocity;
		return m.dot(o, m.crossNumVec2(u, s)) + m.dot(s, m.sub(m.addCrossNumVec2(l, d, r), m.addCrossNumVec2(c, u, n)));
	}, i.prototype.isLimitEnabled = function() {
		return this.m_enableLimit;
	}, i.prototype.enableLimit = function(e) {
		e != this.m_enableLimit && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_enableLimit = e, this.m_impulse.z = 0);
	}, i.prototype.getLowerLimit = function() {
		return this.m_lowerTranslation;
	}, i.prototype.getUpperLimit = function() {
		return this.m_upperTranslation;
	}, i.prototype.setLimits = function(e, t) {
		(e != this.m_lowerTranslation || t != this.m_upperTranslation) && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_lowerTranslation = e, this.m_upperTranslation = t, this.m_impulse.z = 0);
	}, i.prototype.isMotorEnabled = function() {
		return this.m_enableMotor;
	}, i.prototype.enableMotor = function(e) {
		e != this.m_enableMotor && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_enableMotor = e);
	}, i.prototype.setMotorSpeed = function(e) {
		e != this.m_motorSpeed && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_motorSpeed = e);
	}, i.prototype.setMaxMotorForce = function(e) {
		e != this.m_maxMotorForce && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_maxMotorForce = e);
	}, i.prototype.getMaxMotorForce = function() {
		return this.m_maxMotorForce;
	}, i.prototype.getMotorSpeed = function() {
		return this.m_motorSpeed;
	}, i.prototype.getMotorForce = function(e) {
		return e * this.m_motorImpulse;
	}, i.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	}, i.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	}, i.prototype.getReactionForce = function(e) {
		return m.combine(this.m_impulse.x, this.m_perp, this.m_motorImpulse + this.m_impulse.z, this.m_axis).mul(e);
	}, i.prototype.getReactionTorque = function(e) {
		return e * this.m_impulse.y;
	}, i.prototype.initVelocityConstraints = function(e) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter, this.m_localCenterB = this.m_bodyB.m_sweep.localCenter, this.m_invMassA = this.m_bodyA.m_invMass, this.m_invMassB = this.m_bodyB.m_invMass, this.m_invIA = this.m_bodyA.m_invI, this.m_invIB = this.m_bodyB.m_invI;
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyA.c_velocity.v, i = this.m_bodyA.c_velocity.w, a = this.m_bodyB.c_position.c, o = this.m_bodyB.c_position.a, s = this.m_bodyB.c_velocity.v, c = this.m_bodyB.c_velocity.w, l = V.neo(n), u = V.neo(o), d = V.mulVec2(l, m.sub(this.m_localAnchorA, this.m_localCenterA)), f = V.mulVec2(u, m.sub(this.m_localAnchorB, this.m_localCenterB)), p = m.zero();
		p.addCombine(1, a, 1, f), p.subCombine(1, t, 1, d);
		var h = this.m_invMassA, g = this.m_invMassB, _ = this.m_invIA, v = this.m_invIB;
		this.m_axis = V.mulVec2(l, this.m_localXAxisA), this.m_a1 = m.crossVec2Vec2(m.add(p, d), this.m_axis), this.m_a2 = m.crossVec2Vec2(f, this.m_axis), this.m_motorMass = h + g + _ * this.m_a1 * this.m_a1 + v * this.m_a2 * this.m_a2, this.m_motorMass > 0 && (this.m_motorMass = 1 / this.m_motorMass), this.m_perp = V.mulVec2(l, this.m_localYAxisA), this.m_s1 = m.crossVec2Vec2(m.add(p, d), this.m_perp), this.m_s2 = m.crossVec2Vec2(f, this.m_perp), m.crossVec2Vec2(d, this.m_perp);
		var y = h + g + _ * this.m_s1 * this.m_s1 + v * this.m_s2 * this.m_s2, x = _ * this.m_s1 + v * this.m_s2, S = _ * this.m_s1 * this.m_a1 + v * this.m_s2 * this.m_a2, C = _ + v;
		C == 0 && (C = 1);
		var w = _ * this.m_a1 + v * this.m_a2, T = h + g + _ * this.m_a1 * this.m_a1 + v * this.m_a2 * this.m_a2;
		if (this.m_K.ex.set(y, x, S), this.m_K.ey.set(x, C, w), this.m_K.ez.set(S, w, T), this.m_enableLimit) {
			var E = m.dot(this.m_axis, p);
			Ur(this.m_upperTranslation - this.m_lowerTranslation) < 2 * b.linearSlop ? this.m_limitState = Kr.equalLimits : E <= this.m_lowerTranslation ? this.m_limitState != Kr.atLowerLimit && (this.m_limitState = Kr.atLowerLimit, this.m_impulse.z = 0) : E >= this.m_upperTranslation ? this.m_limitState != Kr.atUpperLimit && (this.m_limitState = Kr.atUpperLimit, this.m_impulse.z = 0) : (this.m_limitState = Kr.inactiveLimit, this.m_impulse.z = 0);
		} else this.m_limitState = Kr.inactiveLimit, this.m_impulse.z = 0;
		if (this.m_enableMotor == 0 && (this.m_motorImpulse = 0), e.warmStarting) {
			this.m_impulse.mul(e.dtRatio), this.m_motorImpulse *= e.dtRatio;
			var D = m.combine(this.m_impulse.x, this.m_perp, this.m_motorImpulse + this.m_impulse.z, this.m_axis), O = this.m_impulse.x * this.m_s1 + this.m_impulse.y + (this.m_motorImpulse + this.m_impulse.z) * this.m_a1, k = this.m_impulse.x * this.m_s2 + this.m_impulse.y + (this.m_motorImpulse + this.m_impulse.z) * this.m_a2;
			r.subMul(h, D), i -= _ * O, s.addMul(g, D), c += v * k;
		} else this.m_impulse.setZero(), this.m_motorImpulse = 0;
		this.m_bodyA.c_velocity.v.setVec2(r), this.m_bodyA.c_velocity.w = i, this.m_bodyB.c_velocity.v.setVec2(s), this.m_bodyB.c_velocity.w = c;
	}, i.prototype.solveVelocityConstraints = function(e) {
		var t = this.m_bodyA.c_velocity.v, n = this.m_bodyA.c_velocity.w, r = this.m_bodyB.c_velocity.v, i = this.m_bodyB.c_velocity.w, a = this.m_invMassA, o = this.m_invMassB, s = this.m_invIA, l = this.m_invIB;
		if (this.m_enableMotor && this.m_limitState != Kr.equalLimits) {
			var u = m.dot(this.m_axis, m.sub(r, t)) + this.m_a2 * i - this.m_a1 * n, d = this.m_motorMass * (this.m_motorSpeed - u), f = this.m_motorImpulse, p = e.dt * this.m_maxMotorForce;
			this.m_motorImpulse = c(this.m_motorImpulse + d, -p, p), d = this.m_motorImpulse - f;
			var h = m.mulNumVec2(d, this.m_axis), g = d * this.m_a1, _ = d * this.m_a2;
			t.subMul(a, h), n -= s * g, r.addMul(o, h), i += l * _;
		}
		var v = m.zero();
		if (v.x += m.dot(this.m_perp, r) + this.m_s2 * i, v.x -= m.dot(this.m_perp, t) + this.m_s1 * n, v.y = i - n, this.m_enableLimit && this.m_limitState != Kr.inactiveLimit) {
			var y = 0;
			y += m.dot(this.m_axis, r) + this.m_a2 * i, y -= m.dot(this.m_axis, t) + this.m_a1 * n;
			var u = new J(v.x, v.y, y), b = J.clone(this.m_impulse), x = this.m_K.solve33(J.neg(u));
			this.m_impulse.add(x), this.m_limitState == Kr.atLowerLimit ? this.m_impulse.z = Wr(this.m_impulse.z, 0) : this.m_limitState == Kr.atUpperLimit && (this.m_impulse.z = Gr(this.m_impulse.z, 0));
			var S = m.combine(-1, v, -(this.m_impulse.z - b.z), m.neo(this.m_K.ez.x, this.m_K.ez.y)), C = m.add(this.m_K.solve22(S), m.neo(b.x, b.y));
			this.m_impulse.x = C.x, this.m_impulse.y = C.y, x = J.sub(this.m_impulse, b);
			var h = m.combine(x.x, this.m_perp, x.z, this.m_axis), g = x.x * this.m_s1 + x.y + x.z * this.m_a1, _ = x.x * this.m_s2 + x.y + x.z * this.m_a2;
			t.subMul(a, h), n -= s * g, r.addMul(o, h), i += l * _;
		} else {
			var x = this.m_K.solve22(m.neg(v));
			this.m_impulse.x += x.x, this.m_impulse.y += x.y;
			var h = m.mulNumVec2(x.x, this.m_perp), g = x.x * this.m_s1 + x.y, _ = x.x * this.m_s2 + x.y;
			t.subMul(a, h), n -= s * g, r.addMul(o, h), i += l * _;
		}
		this.m_bodyA.c_velocity.v = t, this.m_bodyA.c_velocity.w = n, this.m_bodyB.c_velocity.v = r, this.m_bodyB.c_velocity.w = i;
	}, i.prototype.solvePositionConstraints = function(e) {
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyB.c_position.c, i = this.m_bodyB.c_position.a, a = V.neo(n), o = V.neo(i), s = this.m_invMassA, l = this.m_invMassB, u = this.m_invIA, d = this.m_invIB, f = V.mulVec2(a, m.sub(this.m_localAnchorA, this.m_localCenterA)), p = V.mulVec2(o, m.sub(this.m_localAnchorB, this.m_localCenterB)), h = m.sub(m.add(r, p), m.add(t, f)), g = V.mulVec2(a, this.m_localXAxisA), _ = m.crossVec2Vec2(m.add(h, f), g), v = m.crossVec2Vec2(p, g), y = V.mulVec2(a, this.m_localYAxisA), x = m.crossVec2Vec2(m.add(h, f), y), S = m.crossVec2Vec2(p, y), C = new J(), w = m.zero();
		w.x = m.dot(y, h), w.y = i - n - this.m_referenceAngle;
		var T = Ur(w.x), E = Ur(w.y), D = b.linearSlop, O = b.maxLinearCorrection, k = !1, ee = 0;
		if (this.m_enableLimit) {
			var A = m.dot(g, h);
			Ur(this.m_upperTranslation - this.m_lowerTranslation) < 2 * D ? (ee = c(A, -O, O), T = Wr(T, Ur(A)), k = !0) : A <= this.m_lowerTranslation ? (ee = c(A - this.m_lowerTranslation + D, -O, 0), T = Math.max(T, this.m_lowerTranslation - A), k = !0) : A >= this.m_upperTranslation && (ee = c(A - this.m_upperTranslation - D, 0, O), T = Math.max(T, A - this.m_upperTranslation), k = !0);
		}
		if (k) {
			var te = s + l + u * x * x + d * S * S, ne = u * x + d * S, j = u * x * _ + d * S * v, re = u + d;
			re == 0 && (re = 1);
			var M = u * _ + d * v, N = s + l + u * _ * _ + d * v * v, P = new Rr();
			P.ex.set(te, ne, j), P.ey.set(ne, re, M), P.ez.set(j, M, N);
			var ie = new J();
			ie.x = w.x, ie.y = w.y, ie.z = ee, C = P.solve33(J.neg(ie));
		} else {
			var te = s + l + u * x * x + d * S * S, ne = u * x + d * S, re = u + d;
			re == 0 && (re = 1);
			var P = new un();
			P.ex.setNum(te, ne), P.ey.setNum(ne, re);
			var ae = P.solve(m.neg(w));
			C.x = ae.x, C.y = ae.y, C.z = 0;
		}
		var oe = m.combine(C.x, y, C.z, g), se = C.x * x + C.y + C.z * _, F = C.x * S + C.y + C.z * v;
		return t.subMul(s, oe), n -= u * se, r.addMul(l, oe), i += d * F, this.m_bodyA.c_position.c = t, this.m_bodyA.c_position.a = n, this.m_bodyB.c_position.c = r, this.m_bodyB.c_position.a = i, T <= b.linearSlop && E <= b.angularSlop;
	}, i.TYPE = "prismatic-joint", i;
})(it), Yr = { ratio: 1 }, Xr = (function(e) {
	t(i, e);
	function i(t, n, a, o, s, c) {
		var l = this;
		if (!(l instanceof i)) return new i(t, n, a, o, s, c);
		t = r(t, Yr), l = e.call(this, t, n, a) || this, n = l.m_bodyA, a = l.m_bodyB, l.m_type = i.TYPE, l.m_joint1 = o || t.joint1, l.m_joint2 = s || t.joint2, l.m_ratio = Number.isFinite(c) ? c : t.ratio, l.m_type1 = l.m_joint1.getType(), l.m_type2 = l.m_joint2.getType();
		var u, d;
		l.m_bodyC = l.m_joint1.getBodyA(), l.m_bodyA = l.m_joint1.getBodyB();
		var f = l.m_bodyA.m_xf, p = l.m_bodyA.m_sweep.a, h = l.m_bodyC.m_xf, g = l.m_bodyC.m_sweep.a;
		if (l.m_type1 === Hr.TYPE) {
			var _ = l.m_joint1;
			l.m_localAnchorC = _.m_localAnchorA, l.m_localAnchorA = _.m_localAnchorB, l.m_referenceAngleA = _.m_referenceAngle, l.m_localAxisC = m.zero(), u = p - g - l.m_referenceAngleA;
		} else {
			var v = l.m_joint1;
			l.m_localAnchorC = v.m_localAnchorA, l.m_localAnchorA = v.m_localAnchorB, l.m_referenceAngleA = v.m_referenceAngle, l.m_localAxisC = v.m_localXAxisA;
			var y = l.m_localAnchorC, b = V.mulTVec2(h.q, m.add(V.mulVec2(f.q, l.m_localAnchorA), m.sub(f.p, h.p)));
			u = m.dot(b, l.m_localAxisC) - m.dot(y, l.m_localAxisC);
		}
		l.m_bodyD = l.m_joint2.getBodyA(), l.m_bodyB = l.m_joint2.getBodyB();
		var x = l.m_bodyB.m_xf, S = l.m_bodyB.m_sweep.a, C = l.m_bodyD.m_xf, w = l.m_bodyD.m_sweep.a;
		if (l.m_type2 === Hr.TYPE) {
			var _ = l.m_joint2;
			l.m_localAnchorD = _.m_localAnchorA, l.m_localAnchorB = _.m_localAnchorB, l.m_referenceAngleB = _.m_referenceAngle, l.m_localAxisD = m.zero(), d = S - w - l.m_referenceAngleB;
		} else {
			var v = l.m_joint2;
			l.m_localAnchorD = v.m_localAnchorA, l.m_localAnchorB = v.m_localAnchorB, l.m_referenceAngleB = v.m_referenceAngle, l.m_localAxisD = v.m_localXAxisA;
			var T = l.m_localAnchorD, E = V.mulTVec2(C.q, m.add(V.mulVec2(x.q, l.m_localAnchorB), m.sub(x.p, C.p)));
			d = m.dot(E, l.m_localAxisD) - m.dot(T, l.m_localAxisD);
		}
		return l.m_constant = u + l.m_ratio * d, l.m_impulse = 0, l;
	}
	return i.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			joint1: this.m_joint1,
			joint2: this.m_joint2,
			ratio: this.m_ratio
		};
	}, i._deserialize = function(e, t, r) {
		return e = n({}, e), e.bodyA = r(H, e.bodyA, t), e.bodyB = r(H, e.bodyB, t), e.joint1 = r(it, e.joint1, t), e.joint2 = r(it, e.joint2, t), new i(e);
	}, i.prototype._reset = function(e) {
		Number.isFinite(e.ratio) && (this.m_ratio = e.ratio);
	}, i.prototype.getJoint1 = function() {
		return this.m_joint1;
	}, i.prototype.getJoint2 = function() {
		return this.m_joint2;
	}, i.prototype.setRatio = function(e) {
		this.m_ratio = e;
	}, i.prototype.getRatio = function() {
		return this.m_ratio;
	}, i.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	}, i.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	}, i.prototype.getReactionForce = function(e) {
		return m.mulNumVec2(this.m_impulse, this.m_JvAC).mul(e);
	}, i.prototype.getReactionTorque = function(e) {
		return e * (this.m_impulse * this.m_JwA);
	}, i.prototype.initVelocityConstraints = function(e) {
		this.m_lcA = this.m_bodyA.m_sweep.localCenter, this.m_lcB = this.m_bodyB.m_sweep.localCenter, this.m_lcC = this.m_bodyC.m_sweep.localCenter, this.m_lcD = this.m_bodyD.m_sweep.localCenter, this.m_mA = this.m_bodyA.m_invMass, this.m_mB = this.m_bodyB.m_invMass, this.m_mC = this.m_bodyC.m_invMass, this.m_mD = this.m_bodyD.m_invMass, this.m_iA = this.m_bodyA.m_invI, this.m_iB = this.m_bodyB.m_invI, this.m_iC = this.m_bodyC.m_invI, this.m_iD = this.m_bodyD.m_invI;
		var t = this.m_bodyA.c_position.a, n = this.m_bodyA.c_velocity.v, r = this.m_bodyA.c_velocity.w, i = this.m_bodyB.c_position.a, a = this.m_bodyB.c_velocity.v, o = this.m_bodyB.c_velocity.w, s = this.m_bodyC.c_position.a, c = this.m_bodyC.c_velocity.v, l = this.m_bodyC.c_velocity.w, u = this.m_bodyD.c_position.a, d = this.m_bodyD.c_velocity.v, f = this.m_bodyD.c_velocity.w, p = V.neo(t), h = V.neo(i), g = V.neo(s), _ = V.neo(u);
		if (this.m_mass = 0, this.m_type1 == Hr.TYPE) this.m_JvAC = m.zero(), this.m_JwA = 1, this.m_JwC = 1, this.m_mass += this.m_iA + this.m_iC;
		else {
			var v = V.mulVec2(g, this.m_localAxisC), y = V.mulSub(g, this.m_localAnchorC, this.m_lcC), b = V.mulSub(p, this.m_localAnchorA, this.m_lcA);
			this.m_JvAC = v, this.m_JwC = m.crossVec2Vec2(y, v), this.m_JwA = m.crossVec2Vec2(b, v), this.m_mass += this.m_mC + this.m_mA + this.m_iC * this.m_JwC * this.m_JwC + this.m_iA * this.m_JwA * this.m_JwA;
		}
		if (this.m_type2 == Hr.TYPE) this.m_JvBD = m.zero(), this.m_JwB = this.m_ratio, this.m_JwD = this.m_ratio, this.m_mass += this.m_ratio * this.m_ratio * (this.m_iB + this.m_iD);
		else {
			var v = V.mulVec2(_, this.m_localAxisD), x = V.mulSub(_, this.m_localAnchorD, this.m_lcD), S = V.mulSub(h, this.m_localAnchorB, this.m_lcB);
			this.m_JvBD = m.mulNumVec2(this.m_ratio, v), this.m_JwD = this.m_ratio * m.crossVec2Vec2(x, v), this.m_JwB = this.m_ratio * m.crossVec2Vec2(S, v), this.m_mass += this.m_ratio * this.m_ratio * (this.m_mD + this.m_mB) + this.m_iD * this.m_JwD * this.m_JwD + this.m_iB * this.m_JwB * this.m_JwB;
		}
		this.m_mass = this.m_mass > 0 ? 1 / this.m_mass : 0, e.warmStarting ? (n.addMul(this.m_mA * this.m_impulse, this.m_JvAC), r += this.m_iA * this.m_impulse * this.m_JwA, a.addMul(this.m_mB * this.m_impulse, this.m_JvBD), o += this.m_iB * this.m_impulse * this.m_JwB, c.subMul(this.m_mC * this.m_impulse, this.m_JvAC), l -= this.m_iC * this.m_impulse * this.m_JwC, d.subMul(this.m_mD * this.m_impulse, this.m_JvBD), f -= this.m_iD * this.m_impulse * this.m_JwD) : this.m_impulse = 0, this.m_bodyA.c_velocity.v.setVec2(n), this.m_bodyA.c_velocity.w = r, this.m_bodyB.c_velocity.v.setVec2(a), this.m_bodyB.c_velocity.w = o, this.m_bodyC.c_velocity.v.setVec2(c), this.m_bodyC.c_velocity.w = l, this.m_bodyD.c_velocity.v.setVec2(d), this.m_bodyD.c_velocity.w = f;
	}, i.prototype.solveVelocityConstraints = function(e) {
		var t = this.m_bodyA.c_velocity.v, n = this.m_bodyA.c_velocity.w, r = this.m_bodyB.c_velocity.v, i = this.m_bodyB.c_velocity.w, a = this.m_bodyC.c_velocity.v, o = this.m_bodyC.c_velocity.w, s = this.m_bodyD.c_velocity.v, c = this.m_bodyD.c_velocity.w, l = m.dot(this.m_JvAC, t) - m.dot(this.m_JvAC, a) + m.dot(this.m_JvBD, r) - m.dot(this.m_JvBD, s);
		l += this.m_JwA * n - this.m_JwC * o + (this.m_JwB * i - this.m_JwD * c);
		var u = -this.m_mass * l;
		this.m_impulse += u, t.addMul(this.m_mA * u, this.m_JvAC), n += this.m_iA * u * this.m_JwA, r.addMul(this.m_mB * u, this.m_JvBD), i += this.m_iB * u * this.m_JwB, a.subMul(this.m_mC * u, this.m_JvAC), o -= this.m_iC * u * this.m_JwC, s.subMul(this.m_mD * u, this.m_JvBD), c -= this.m_iD * u * this.m_JwD, this.m_bodyA.c_velocity.v.setVec2(t), this.m_bodyA.c_velocity.w = n, this.m_bodyB.c_velocity.v.setVec2(r), this.m_bodyB.c_velocity.w = i, this.m_bodyC.c_velocity.v.setVec2(a), this.m_bodyC.c_velocity.w = o, this.m_bodyD.c_velocity.v.setVec2(s), this.m_bodyD.c_velocity.w = c;
	}, i.prototype.solvePositionConstraints = function(e) {
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyB.c_position.c, i = this.m_bodyB.c_position.a, a = this.m_bodyC.c_position.c, o = this.m_bodyC.c_position.a, s = this.m_bodyD.c_position.c, c = this.m_bodyD.c_position.a, l = V.neo(n), u = V.neo(i), d = V.neo(o), f = V.neo(c), p = 0, h, g, _, v, y, x, S, C, w = 0;
		if (this.m_type1 == Hr.TYPE) _ = m.zero(), y = 1, S = 1, w += this.m_iA + this.m_iC, h = n - o - this.m_referenceAngleA;
		else {
			var T = V.mulVec2(d, this.m_localAxisC), E = V.mulSub(d, this.m_localAnchorC, this.m_lcC), D = V.mulSub(l, this.m_localAnchorA, this.m_lcA);
			_ = T, S = m.crossVec2Vec2(E, T), y = m.crossVec2Vec2(D, T), w += this.m_mC + this.m_mA + this.m_iC * S * S + this.m_iA * y * y;
			var O = m.sub(this.m_localAnchorC, this.m_lcC), k = V.mulTVec2(d, m.add(D, m.sub(t, a)));
			h = m.dot(m.sub(k, O), this.m_localAxisC);
		}
		if (this.m_type2 == Hr.TYPE) v = m.zero(), x = this.m_ratio, C = this.m_ratio, w += this.m_ratio * this.m_ratio * (this.m_iB + this.m_iD), g = i - c - this.m_referenceAngleB;
		else {
			var T = V.mulVec2(f, this.m_localAxisD), ee = V.mulSub(f, this.m_localAnchorD, this.m_lcD), A = V.mulSub(u, this.m_localAnchorB, this.m_lcB);
			v = m.mulNumVec2(this.m_ratio, T), C = this.m_ratio * m.crossVec2Vec2(ee, T), x = this.m_ratio * m.crossVec2Vec2(A, T), w += this.m_ratio * this.m_ratio * (this.m_mD + this.m_mB) + this.m_iD * C * C + this.m_iB * x * x;
			var te = m.sub(this.m_localAnchorD, this.m_lcD), ne = V.mulTVec2(f, m.add(A, m.sub(r, s)));
			g = m.dot(ne, this.m_localAxisD) - m.dot(te, this.m_localAxisD);
		}
		var j = h + this.m_ratio * g - this.m_constant, re = 0;
		return w > 0 && (re = -j / w), t.addMul(this.m_mA * re, _), n += this.m_iA * re * y, r.addMul(this.m_mB * re, v), i += this.m_iB * re * x, a.subMul(this.m_mC * re, _), o -= this.m_iC * re * S, s.subMul(this.m_mD * re, v), c -= this.m_iD * re * C, this.m_bodyA.c_position.c.setVec2(t), this.m_bodyA.c_position.a = n, this.m_bodyB.c_position.c.setVec2(r), this.m_bodyB.c_position.a = i, this.m_bodyC.c_position.c.setVec2(a), this.m_bodyC.c_position.a = o, this.m_bodyD.c_position.c.setVec2(s), this.m_bodyD.c_position.a = c, p < b.linearSlop;
	}, i.TYPE = "gear-joint", i;
})(it), Zr = {
	maxForce: 1,
	maxTorque: 1,
	correctionFactor: .3
}, Qr = (function(e) {
	t(i, e);
	function i(t, n, a) {
		var o = this;
		return o instanceof i ? (t = r(t, Zr), o = e.call(this, t, n, a) || this, n = o.m_bodyA, a = o.m_bodyB, o.m_type = i.TYPE, o.m_linearOffset = m.isValid(t.linearOffset) ? m.clone(t.linearOffset) : n.getLocalPoint(a.getPosition()), o.m_angularOffset = Number.isFinite(t.angularOffset) ? t.angularOffset : a.getAngle() - n.getAngle(), o.m_linearImpulse = m.zero(), o.m_angularImpulse = 0, o.m_maxForce = t.maxForce, o.m_maxTorque = t.maxTorque, o.m_correctionFactor = t.correctionFactor, o) : new i(t, n, a);
	}
	return i.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			maxForce: this.m_maxForce,
			maxTorque: this.m_maxTorque,
			correctionFactor: this.m_correctionFactor,
			linearOffset: this.m_linearOffset,
			angularOffset: this.m_angularOffset
		};
	}, i._deserialize = function(e, t, r) {
		return e = n({}, e), e.bodyA = r(H, e.bodyA, t), e.bodyB = r(H, e.bodyB, t), new i(e);
	}, i.prototype._reset = function(e) {
		Number.isFinite(e.angularOffset) && (this.m_angularOffset = e.angularOffset), Number.isFinite(e.maxForce) && (this.m_maxForce = e.maxForce), Number.isFinite(e.maxTorque) && (this.m_maxTorque = e.maxTorque), Number.isFinite(e.correctionFactor) && (this.m_correctionFactor = e.correctionFactor), m.isValid(e.linearOffset) && this.m_linearOffset.set(e.linearOffset);
	}, i.prototype.setMaxForce = function(e) {
		this.m_maxForce = e;
	}, i.prototype.getMaxForce = function() {
		return this.m_maxForce;
	}, i.prototype.setMaxTorque = function(e) {
		this.m_maxTorque = e;
	}, i.prototype.getMaxTorque = function() {
		return this.m_maxTorque;
	}, i.prototype.setCorrectionFactor = function(e) {
		this.m_correctionFactor = e;
	}, i.prototype.getCorrectionFactor = function() {
		return this.m_correctionFactor;
	}, i.prototype.setLinearOffset = function(e) {
		(e.x != this.m_linearOffset.x || e.y != this.m_linearOffset.y) && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_linearOffset.set(e));
	}, i.prototype.getLinearOffset = function() {
		return this.m_linearOffset;
	}, i.prototype.setAngularOffset = function(e) {
		e != this.m_angularOffset && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_angularOffset = e);
	}, i.prototype.getAngularOffset = function() {
		return this.m_angularOffset;
	}, i.prototype.getAnchorA = function() {
		return this.m_bodyA.getPosition();
	}, i.prototype.getAnchorB = function() {
		return this.m_bodyB.getPosition();
	}, i.prototype.getReactionForce = function(e) {
		return m.mulNumVec2(e, this.m_linearImpulse);
	}, i.prototype.getReactionTorque = function(e) {
		return e * this.m_angularImpulse;
	}, i.prototype.initVelocityConstraints = function(e) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter, this.m_localCenterB = this.m_bodyB.m_sweep.localCenter, this.m_invMassA = this.m_bodyA.m_invMass, this.m_invMassB = this.m_bodyB.m_invMass, this.m_invIA = this.m_bodyA.m_invI, this.m_invIB = this.m_bodyB.m_invI;
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyA.c_velocity.v, i = this.m_bodyA.c_velocity.w, a = this.m_bodyB.c_position.c, o = this.m_bodyB.c_position.a, s = this.m_bodyB.c_velocity.v, c = this.m_bodyB.c_velocity.w, l = V.neo(n), u = V.neo(o);
		this.m_rA = V.mulVec2(l, m.sub(this.m_linearOffset, this.m_localCenterA)), this.m_rB = V.mulVec2(u, m.neg(this.m_localCenterB));
		var d = this.m_invMassA, f = this.m_invMassB, p = this.m_invIA, h = this.m_invIB, g = new un();
		if (g.ex.x = d + f + p * this.m_rA.y * this.m_rA.y + h * this.m_rB.y * this.m_rB.y, g.ex.y = -p * this.m_rA.x * this.m_rA.y - h * this.m_rB.x * this.m_rB.y, g.ey.x = g.ex.y, g.ey.y = d + f + p * this.m_rA.x * this.m_rA.x + h * this.m_rB.x * this.m_rB.x, this.m_linearMass = g.getInverse(), this.m_angularMass = p + h, this.m_angularMass > 0 && (this.m_angularMass = 1 / this.m_angularMass), this.m_linearError = m.zero(), this.m_linearError.addCombine(1, a, 1, this.m_rB), this.m_linearError.subCombine(1, t, 1, this.m_rA), this.m_angularError = o - n - this.m_angularOffset, e.warmStarting) {
			this.m_linearImpulse.mul(e.dtRatio), this.m_angularImpulse *= e.dtRatio;
			var _ = m.neo(this.m_linearImpulse.x, this.m_linearImpulse.y);
			r.subMul(d, _), i -= p * (m.crossVec2Vec2(this.m_rA, _) + this.m_angularImpulse), s.addMul(f, _), c += h * (m.crossVec2Vec2(this.m_rB, _) + this.m_angularImpulse);
		} else this.m_linearImpulse.setZero(), this.m_angularImpulse = 0;
		this.m_bodyA.c_velocity.v = r, this.m_bodyA.c_velocity.w = i, this.m_bodyB.c_velocity.v = s, this.m_bodyB.c_velocity.w = c;
	}, i.prototype.solveVelocityConstraints = function(e) {
		var t = this.m_bodyA.c_velocity.v, n = this.m_bodyA.c_velocity.w, r = this.m_bodyB.c_velocity.v, i = this.m_bodyB.c_velocity.w, a = this.m_invMassA, o = this.m_invMassB, s = this.m_invIA, l = this.m_invIB, u = e.dt, d = e.inv_dt, f = i - n + d * this.m_correctionFactor * this.m_angularError, p = -this.m_angularMass * f, h = this.m_angularImpulse, g = u * this.m_maxTorque;
		this.m_angularImpulse = c(this.m_angularImpulse + p, -g, g), p = this.m_angularImpulse - h, n -= s * p, i += l * p;
		var f = m.zero();
		f.addCombine(1, r, 1, m.crossNumVec2(i, this.m_rB)), f.subCombine(1, t, 1, m.crossNumVec2(n, this.m_rA)), f.addMul(d * this.m_correctionFactor, this.m_linearError);
		var p = m.neg(un.mulVec2(this.m_linearMass, f)), h = m.clone(this.m_linearImpulse);
		this.m_linearImpulse.add(p);
		var g = u * this.m_maxForce;
		this.m_linearImpulse.clamp(g), p = m.sub(this.m_linearImpulse, h), t.subMul(a, p), n -= s * m.crossVec2Vec2(this.m_rA, p), r.addMul(o, p), i += l * m.crossVec2Vec2(this.m_rB, p), this.m_bodyA.c_velocity.v = t, this.m_bodyA.c_velocity.w = n, this.m_bodyB.c_velocity.v = r, this.m_bodyB.c_velocity.w = i;
	}, i.prototype.solvePositionConstraints = function(e) {
		return !0;
	}, i.TYPE = "motor-joint", i;
})(it), $r = Math.PI, ei = {
	maxForce: 0,
	frequencyHz: 5,
	dampingRatio: .7
}, ti = (function(e) {
	t(i, e);
	function i(t, n, a, o) {
		var s = this;
		return s instanceof i ? (t = r(t, ei), s = e.call(this, t, n, a) || this, n = s.m_bodyA, a = s.m_bodyB, s.m_type = i.TYPE, m.isValid(o) ? s.m_targetA = m.clone(o) : m.isValid(t.target) ? s.m_targetA = m.clone(t.target) : s.m_targetA = m.zero(), s.m_localAnchorB = Fe.mulTVec2(a.getTransform(), s.m_targetA), s.m_maxForce = t.maxForce, s.m_impulse = m.zero(), s.m_frequencyHz = t.frequencyHz, s.m_dampingRatio = t.dampingRatio, s.m_beta = 0, s.m_gamma = 0, s.m_rB = m.zero(), s.m_localCenterB = m.zero(), s.m_invMassB = 0, s.m_invIB = 0, s.m_mass = new un(), s.m_C = m.zero(), s) : new i(t, n, a, o);
	}
	return i.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			target: this.m_targetA,
			maxForce: this.m_maxForce,
			frequencyHz: this.m_frequencyHz,
			dampingRatio: this.m_dampingRatio,
			_localAnchorB: this.m_localAnchorB
		};
	}, i._deserialize = function(e, t, r) {
		e = n({}, e), e.bodyA = r(H, e.bodyA, t), e.bodyB = r(H, e.bodyB, t), e.target = m.clone(e.target);
		var a = new i(e);
		return e._localAnchorB && (a.m_localAnchorB = e._localAnchorB), a;
	}, i.prototype._reset = function(e) {
		Number.isFinite(e.maxForce) && (this.m_maxForce = e.maxForce), Number.isFinite(e.frequencyHz) && (this.m_frequencyHz = e.frequencyHz), Number.isFinite(e.dampingRatio) && (this.m_dampingRatio = e.dampingRatio);
	}, i.prototype.setTarget = function(e) {
		m.areEqual(e, this.m_targetA) || (this.m_bodyB.setAwake(!0), this.m_targetA.set(e));
	}, i.prototype.getTarget = function() {
		return this.m_targetA;
	}, i.prototype.setMaxForce = function(e) {
		this.m_maxForce = e;
	}, i.prototype.getMaxForce = function() {
		return this.m_maxForce;
	}, i.prototype.setFrequency = function(e) {
		this.m_frequencyHz = e;
	}, i.prototype.getFrequency = function() {
		return this.m_frequencyHz;
	}, i.prototype.setDampingRatio = function(e) {
		this.m_dampingRatio = e;
	}, i.prototype.getDampingRatio = function() {
		return this.m_dampingRatio;
	}, i.prototype.getAnchorA = function() {
		return m.clone(this.m_targetA);
	}, i.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	}, i.prototype.getReactionForce = function(e) {
		return m.mulNumVec2(e, this.m_impulse);
	}, i.prototype.getReactionTorque = function(e) {
		return e * 0;
	}, i.prototype.shiftOrigin = function(e) {
		this.m_targetA.sub(e);
	}, i.prototype.initVelocityConstraints = function(e) {
		this.m_localCenterB = this.m_bodyB.m_sweep.localCenter, this.m_invMassB = this.m_bodyB.m_invMass, this.m_invIB = this.m_bodyB.m_invI;
		var t = this.m_bodyB.c_position, n = this.m_bodyB.c_velocity, r = t.c, i = t.a, a = n.v, o = n.w, s = V.neo(i), c = this.m_bodyB.getMass(), l = 2 * $r * this.m_frequencyHz, u = 2 * c * this.m_dampingRatio * l, d = l * l * c, f = e.dt;
		this.m_gamma = f * (u + f * d), this.m_gamma != 0 && (this.m_gamma = 1 / this.m_gamma), this.m_beta = f * d * this.m_gamma, this.m_rB = V.mulVec2(s, m.sub(this.m_localAnchorB, this.m_localCenterB));
		var p = new un();
		p.ex.x = this.m_invMassB + this.m_invIB * this.m_rB.y * this.m_rB.y + this.m_gamma, p.ex.y = -this.m_invIB * this.m_rB.x * this.m_rB.y, p.ey.x = p.ex.y, p.ey.y = this.m_invMassB + this.m_invIB * this.m_rB.x * this.m_rB.x + this.m_gamma, this.m_mass = p.getInverse(), this.m_C.setVec2(r), this.m_C.addCombine(1, this.m_rB, -1, this.m_targetA), this.m_C.mul(this.m_beta), o *= .98, e.warmStarting ? (this.m_impulse.mul(e.dtRatio), a.addMul(this.m_invMassB, this.m_impulse), o += this.m_invIB * m.crossVec2Vec2(this.m_rB, this.m_impulse)) : this.m_impulse.setZero(), n.v.setVec2(a), n.w = o;
	}, i.prototype.solveVelocityConstraints = function(e) {
		var t = this.m_bodyB.c_velocity, n = m.clone(t.v), r = t.w, i = m.crossNumVec2(r, this.m_rB);
		i.add(n), i.addCombine(1, this.m_C, this.m_gamma, this.m_impulse), i.neg();
		var a = un.mulVec2(this.m_mass, i), o = m.clone(this.m_impulse);
		this.m_impulse.add(a);
		var s = e.dt * this.m_maxForce;
		this.m_impulse.clamp(s), a = m.sub(this.m_impulse, o), n.addMul(this.m_invMassB, a), r += this.m_invIB * m.crossVec2Vec2(this.m_rB, a), t.v.setVec2(n), t.w = r;
	}, i.prototype.solvePositionConstraints = function(e) {
		return !0;
	}, i.TYPE = "mouse-joint", i;
})(it), ni = Math.abs, ri = { collideConnected: !0 }, ii = (function(e) {
	t(i, e);
	function i(t, n, a, o, s, c, l, u) {
		var d = this;
		return d instanceof i ? (t = r(t, ri), d = e.call(this, t, n, a) || this, n = d.m_bodyA, a = d.m_bodyB, d.m_type = i.TYPE, d.m_groundAnchorA = m.clone(o || t.groundAnchorA || m.neo(-1, 1)), d.m_groundAnchorB = m.clone(s || t.groundAnchorB || m.neo(1, 1)), d.m_localAnchorA = m.clone(c ? n.getLocalPoint(c) : t.localAnchorA || m.neo(-1, 0)), d.m_localAnchorB = m.clone(l ? a.getLocalPoint(l) : t.localAnchorB || m.neo(1, 0)), d.m_lengthA = Number.isFinite(t.lengthA) ? t.lengthA : m.distance(c, o), d.m_lengthB = Number.isFinite(t.lengthB) ? t.lengthB : m.distance(l, s), d.m_ratio = Number.isFinite(u) ? u : t.ratio, d.m_constant = d.m_lengthA + d.m_ratio * d.m_lengthB, d.m_impulse = 0, d) : new i(t, n, a, o, s, c, l, u);
	}
	return i.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			groundAnchorA: this.m_groundAnchorA,
			groundAnchorB: this.m_groundAnchorB,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			lengthA: this.m_lengthA,
			lengthB: this.m_lengthB,
			ratio: this.m_ratio
		};
	}, i._deserialize = function(e, t, r) {
		return e = n({}, e), e.bodyA = r(H, e.bodyA, t), e.bodyB = r(H, e.bodyB, t), new i(e);
	}, i.prototype._reset = function(e) {
		m.isValid(e.groundAnchorA) && this.m_groundAnchorA.set(e.groundAnchorA), m.isValid(e.groundAnchorB) && this.m_groundAnchorB.set(e.groundAnchorB), m.isValid(e.localAnchorA) ? this.m_localAnchorA.set(e.localAnchorA) : m.isValid(e.anchorA) && this.m_localAnchorA.set(this.m_bodyA.getLocalPoint(e.anchorA)), m.isValid(e.localAnchorB) ? this.m_localAnchorB.set(e.localAnchorB) : m.isValid(e.anchorB) && this.m_localAnchorB.set(this.m_bodyB.getLocalPoint(e.anchorB)), Number.isFinite(e.lengthA) && (this.m_lengthA = e.lengthA), Number.isFinite(e.lengthB) && (this.m_lengthB = e.lengthB), Number.isFinite(e.ratio) && (this.m_ratio = e.ratio);
	}, i.prototype.getGroundAnchorA = function() {
		return this.m_groundAnchorA;
	}, i.prototype.getGroundAnchorB = function() {
		return this.m_groundAnchorB;
	}, i.prototype.getLengthA = function() {
		return this.m_lengthA;
	}, i.prototype.getLengthB = function() {
		return this.m_lengthB;
	}, i.prototype.getRatio = function() {
		return this.m_ratio;
	}, i.prototype.getCurrentLengthA = function() {
		var e = this.m_bodyA.getWorldPoint(this.m_localAnchorA), t = this.m_groundAnchorA;
		return m.distance(e, t);
	}, i.prototype.getCurrentLengthB = function() {
		var e = this.m_bodyB.getWorldPoint(this.m_localAnchorB), t = this.m_groundAnchorB;
		return m.distance(e, t);
	}, i.prototype.shiftOrigin = function(e) {
		this.m_groundAnchorA.sub(e), this.m_groundAnchorB.sub(e);
	}, i.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	}, i.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	}, i.prototype.getReactionForce = function(e) {
		return m.mulNumVec2(this.m_impulse, this.m_uB).mul(e);
	}, i.prototype.getReactionTorque = function(e) {
		return 0;
	}, i.prototype.initVelocityConstraints = function(e) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter, this.m_localCenterB = this.m_bodyB.m_sweep.localCenter, this.m_invMassA = this.m_bodyA.m_invMass, this.m_invMassB = this.m_bodyB.m_invMass, this.m_invIA = this.m_bodyA.m_invI, this.m_invIB = this.m_bodyB.m_invI;
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyA.c_velocity.v, i = this.m_bodyA.c_velocity.w, a = this.m_bodyB.c_position.c, o = this.m_bodyB.c_position.a, s = this.m_bodyB.c_velocity.v, c = this.m_bodyB.c_velocity.w, l = V.neo(n), u = V.neo(o);
		this.m_rA = V.mulVec2(l, m.sub(this.m_localAnchorA, this.m_localCenterA)), this.m_rB = V.mulVec2(u, m.sub(this.m_localAnchorB, this.m_localCenterB)), this.m_uA = m.sub(m.add(t, this.m_rA), this.m_groundAnchorA), this.m_uB = m.sub(m.add(a, this.m_rB), this.m_groundAnchorB);
		var d = this.m_uA.length(), f = this.m_uB.length();
		d > 10 * b.linearSlop ? this.m_uA.mul(1 / d) : this.m_uA.setZero(), f > 10 * b.linearSlop ? this.m_uB.mul(1 / f) : this.m_uB.setZero();
		var p = m.crossVec2Vec2(this.m_rA, this.m_uA), h = m.crossVec2Vec2(this.m_rB, this.m_uB), g = this.m_invMassA + this.m_invIA * p * p, _ = this.m_invMassB + this.m_invIB * h * h;
		if (this.m_mass = g + this.m_ratio * this.m_ratio * _, this.m_mass > 0 && (this.m_mass = 1 / this.m_mass), e.warmStarting) {
			this.m_impulse *= e.dtRatio;
			var v = m.mulNumVec2(-this.m_impulse, this.m_uA), y = m.mulNumVec2(-this.m_ratio * this.m_impulse, this.m_uB);
			r.addMul(this.m_invMassA, v), i += this.m_invIA * m.crossVec2Vec2(this.m_rA, v), s.addMul(this.m_invMassB, y), c += this.m_invIB * m.crossVec2Vec2(this.m_rB, y);
		} else this.m_impulse = 0;
		this.m_bodyA.c_velocity.v = r, this.m_bodyA.c_velocity.w = i, this.m_bodyB.c_velocity.v = s, this.m_bodyB.c_velocity.w = c;
	}, i.prototype.solveVelocityConstraints = function(e) {
		var t = this.m_bodyA.c_velocity.v, n = this.m_bodyA.c_velocity.w, r = this.m_bodyB.c_velocity.v, i = this.m_bodyB.c_velocity.w, a = m.add(t, m.crossNumVec2(n, this.m_rA)), o = m.add(r, m.crossNumVec2(i, this.m_rB)), s = -m.dot(this.m_uA, a) - this.m_ratio * m.dot(this.m_uB, o), c = -this.m_mass * s;
		this.m_impulse += c;
		var l = m.mulNumVec2(-c, this.m_uA), u = m.mulNumVec2(-this.m_ratio * c, this.m_uB);
		t.addMul(this.m_invMassA, l), n += this.m_invIA * m.crossVec2Vec2(this.m_rA, l), r.addMul(this.m_invMassB, u), i += this.m_invIB * m.crossVec2Vec2(this.m_rB, u), this.m_bodyA.c_velocity.v = t, this.m_bodyA.c_velocity.w = n, this.m_bodyB.c_velocity.v = r, this.m_bodyB.c_velocity.w = i;
	}, i.prototype.solvePositionConstraints = function(e) {
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyB.c_position.c, i = this.m_bodyB.c_position.a, a = V.neo(n), o = V.neo(i), s = V.mulVec2(a, m.sub(this.m_localAnchorA, this.m_localCenterA)), c = V.mulVec2(o, m.sub(this.m_localAnchorB, this.m_localCenterB)), l = m.sub(m.add(t, this.m_rA), this.m_groundAnchorA), u = m.sub(m.add(r, this.m_rB), this.m_groundAnchorB), d = l.length(), f = u.length();
		d > 10 * b.linearSlop ? l.mul(1 / d) : l.setZero(), f > 10 * b.linearSlop ? u.mul(1 / f) : u.setZero();
		var p = m.crossVec2Vec2(s, l), h = m.crossVec2Vec2(c, u), g = this.m_invMassA + this.m_invIA * p * p, _ = this.m_invMassB + this.m_invIB * h * h, v = g + this.m_ratio * this.m_ratio * _;
		v > 0 && (v = 1 / v);
		var y = this.m_constant - d - this.m_ratio * f, x = ni(y), S = -v * y, C = m.mulNumVec2(-S, l), w = m.mulNumVec2(-this.m_ratio * S, u);
		return t.addMul(this.m_invMassA, C), n += this.m_invIA * m.crossVec2Vec2(s, C), r.addMul(this.m_invMassB, w), i += this.m_invIB * m.crossVec2Vec2(c, w), this.m_bodyA.c_position.c = t, this.m_bodyA.c_position.a = n, this.m_bodyB.c_position.c = r, this.m_bodyB.c_position.a = i, x < b.linearSlop;
	}, i.TYPE = "pulley-joint", i;
})(it), ai = Math.min, oi;
(function(e) {
	e[e.inactiveLimit = 0] = "inactiveLimit", e[e.atLowerLimit = 1] = "atLowerLimit", e[e.atUpperLimit = 2] = "atUpperLimit", e[e.equalLimits = 3] = "equalLimits";
})(oi ||= {});
var si = { maxLength: 0 }, ci = (function(e) {
	t(i, e);
	function i(t, n, a, o) {
		var s = this;
		return s instanceof i ? (t = r(t, si), s = e.call(this, t, n, a) || this, n = s.m_bodyA, a = s.m_bodyB, s.m_type = i.TYPE, s.m_localAnchorA = m.clone(o ? n.getLocalPoint(o) : t.localAnchorA || m.neo(-1, 0)), s.m_localAnchorB = m.clone(o ? a.getLocalPoint(o) : t.localAnchorB || m.neo(1, 0)), s.m_maxLength = t.maxLength, s.m_mass = 0, s.m_impulse = 0, s.m_length = 0, s.m_state = oi.inactiveLimit, s) : new i(t, n, a, o);
	}
	return i.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			maxLength: this.m_maxLength
		};
	}, i._deserialize = function(e, t, r) {
		return e = n({}, e), e.bodyA = r(H, e.bodyA, t), e.bodyB = r(H, e.bodyB, t), new i(e);
	}, i.prototype._reset = function(e) {
		Number.isFinite(e.maxLength) && (this.m_maxLength = e.maxLength);
	}, i.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	}, i.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	}, i.prototype.setMaxLength = function(e) {
		this.m_maxLength = e;
	}, i.prototype.getMaxLength = function() {
		return this.m_maxLength;
	}, i.prototype.getLimitState = function() {
		return this.m_state;
	}, i.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	}, i.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	}, i.prototype.getReactionForce = function(e) {
		return m.mulNumVec2(this.m_impulse, this.m_u).mul(e);
	}, i.prototype.getReactionTorque = function(e) {
		return 0;
	}, i.prototype.initVelocityConstraints = function(e) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter, this.m_localCenterB = this.m_bodyB.m_sweep.localCenter, this.m_invMassA = this.m_bodyA.m_invMass, this.m_invMassB = this.m_bodyB.m_invMass, this.m_invIA = this.m_bodyA.m_invI, this.m_invIB = this.m_bodyB.m_invI;
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyA.c_velocity.v, i = this.m_bodyA.c_velocity.w, a = this.m_bodyB.c_position.c, o = this.m_bodyB.c_position.a, s = this.m_bodyB.c_velocity.v, c = this.m_bodyB.c_velocity.w, l = V.neo(n), u = V.neo(o);
		if (this.m_rA = V.mulSub(l, this.m_localAnchorA, this.m_localCenterA), this.m_rB = V.mulSub(u, this.m_localAnchorB, this.m_localCenterB), this.m_u = m.zero(), this.m_u.addCombine(1, a, 1, this.m_rB), this.m_u.subCombine(1, t, 1, this.m_rA), this.m_length = this.m_u.length(), this.m_state = this.m_length - this.m_maxLength > 0 ? oi.atUpperLimit : oi.inactiveLimit, this.m_length > b.linearSlop) this.m_u.mul(1 / this.m_length);
		else {
			this.m_u.setZero(), this.m_mass = 0, this.m_impulse = 0;
			return;
		}
		var d = m.crossVec2Vec2(this.m_rA, this.m_u), f = m.crossVec2Vec2(this.m_rB, this.m_u), p = this.m_invMassA + this.m_invIA * d * d + this.m_invMassB + this.m_invIB * f * f;
		if (this.m_mass = p == 0 ? 0 : 1 / p, e.warmStarting) {
			this.m_impulse *= e.dtRatio;
			var h = m.mulNumVec2(this.m_impulse, this.m_u);
			r.subMul(this.m_invMassA, h), i -= this.m_invIA * m.crossVec2Vec2(this.m_rA, h), s.addMul(this.m_invMassB, h), c += this.m_invIB * m.crossVec2Vec2(this.m_rB, h);
		} else this.m_impulse = 0;
		this.m_bodyA.c_velocity.v.setVec2(r), this.m_bodyA.c_velocity.w = i, this.m_bodyB.c_velocity.v.setVec2(s), this.m_bodyB.c_velocity.w = c;
	}, i.prototype.solveVelocityConstraints = function(e) {
		var t = this.m_bodyA.c_velocity.v, n = this.m_bodyA.c_velocity.w, r = this.m_bodyB.c_velocity.v, i = this.m_bodyB.c_velocity.w, a = m.addCrossNumVec2(t, n, this.m_rA), o = m.addCrossNumVec2(r, i, this.m_rB), s = this.m_length - this.m_maxLength, c = m.dot(this.m_u, m.sub(o, a));
		s < 0 && (c += e.inv_dt * s);
		var l = -this.m_mass * c, u = this.m_impulse;
		this.m_impulse = ai(0, this.m_impulse + l), l = this.m_impulse - u;
		var d = m.mulNumVec2(l, this.m_u);
		t.subMul(this.m_invMassA, d), n -= this.m_invIA * m.crossVec2Vec2(this.m_rA, d), r.addMul(this.m_invMassB, d), i += this.m_invIB * m.crossVec2Vec2(this.m_rB, d), this.m_bodyA.c_velocity.v = t, this.m_bodyA.c_velocity.w = n, this.m_bodyB.c_velocity.v = r, this.m_bodyB.c_velocity.w = i;
	}, i.prototype.solvePositionConstraints = function(e) {
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyB.c_position.c, i = this.m_bodyB.c_position.a, a = V.neo(n), o = V.neo(i), s = V.mulSub(a, this.m_localAnchorA, this.m_localCenterA), l = V.mulSub(o, this.m_localAnchorB, this.m_localCenterB), u = m.zero();
		u.addCombine(1, r, 1, l), u.subCombine(1, t, 1, s);
		var d = u.normalize(), f = d - this.m_maxLength;
		f = c(f, 0, b.maxLinearCorrection);
		var p = -this.m_mass * f, h = m.mulNumVec2(p, u);
		return t.subMul(this.m_invMassA, h), n -= this.m_invIA * m.crossVec2Vec2(s, h), r.addMul(this.m_invMassB, h), i += this.m_invIB * m.crossVec2Vec2(l, h), this.m_bodyA.c_position.c.setVec2(t), this.m_bodyA.c_position.a = n, this.m_bodyB.c_position.c.setVec2(r), this.m_bodyB.c_position.a = i, d - this.m_maxLength < b.linearSlop;
	}, i.TYPE = "rope-joint", i;
})(it), li = Math.abs, ui = Math.PI, di = {
	frequencyHz: 0,
	dampingRatio: 0
}, fi = (function(e) {
	t(i, e);
	function i(t, n, a, o) {
		var s = this;
		return s instanceof i ? (t = r(t, di), s = e.call(this, t, n, a) || this, n = s.m_bodyA, a = s.m_bodyB, s.m_type = i.TYPE, s.m_localAnchorA = m.clone(o ? n.getLocalPoint(o) : t.localAnchorA || m.zero()), s.m_localAnchorB = m.clone(o ? a.getLocalPoint(o) : t.localAnchorB || m.zero()), s.m_referenceAngle = Number.isFinite(t.referenceAngle) ? t.referenceAngle : a.getAngle() - n.getAngle(), s.m_frequencyHz = t.frequencyHz, s.m_dampingRatio = t.dampingRatio, s.m_impulse = new J(), s.m_bias = 0, s.m_gamma = 0, s.m_mass = new Rr(), s) : new i(t, n, a, o);
	}
	return i.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			frequencyHz: this.m_frequencyHz,
			dampingRatio: this.m_dampingRatio,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			referenceAngle: this.m_referenceAngle
		};
	}, i._deserialize = function(e, t, r) {
		return e = n({}, e), e.bodyA = r(H, e.bodyA, t), e.bodyB = r(H, e.bodyB, t), new i(e);
	}, i.prototype._reset = function(e) {
		e.anchorA ? this.m_localAnchorA.setVec2(this.m_bodyA.getLocalPoint(e.anchorA)) : e.localAnchorA && this.m_localAnchorA.setVec2(e.localAnchorA), e.anchorB ? this.m_localAnchorB.setVec2(this.m_bodyB.getLocalPoint(e.anchorB)) : e.localAnchorB && this.m_localAnchorB.setVec2(e.localAnchorB), Number.isFinite(e.frequencyHz) && (this.m_frequencyHz = e.frequencyHz), Number.isFinite(e.dampingRatio) && (this.m_dampingRatio = e.dampingRatio);
	}, i.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	}, i.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	}, i.prototype.getReferenceAngle = function() {
		return this.m_referenceAngle;
	}, i.prototype.setFrequency = function(e) {
		this.m_frequencyHz = e;
	}, i.prototype.getFrequency = function() {
		return this.m_frequencyHz;
	}, i.prototype.setDampingRatio = function(e) {
		this.m_dampingRatio = e;
	}, i.prototype.getDampingRatio = function() {
		return this.m_dampingRatio;
	}, i.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	}, i.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	}, i.prototype.getReactionForce = function(e) {
		return m.neo(this.m_impulse.x, this.m_impulse.y).mul(e);
	}, i.prototype.getReactionTorque = function(e) {
		return e * this.m_impulse.z;
	}, i.prototype.initVelocityConstraints = function(e) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter, this.m_localCenterB = this.m_bodyB.m_sweep.localCenter, this.m_invMassA = this.m_bodyA.m_invMass, this.m_invMassB = this.m_bodyB.m_invMass, this.m_invIA = this.m_bodyA.m_invI, this.m_invIB = this.m_bodyB.m_invI;
		var t = this.m_bodyA.c_position.a, n = this.m_bodyA.c_velocity.v, r = this.m_bodyA.c_velocity.w, i = this.m_bodyB.c_position.a, a = this.m_bodyB.c_velocity.v, o = this.m_bodyB.c_velocity.w, s = V.neo(t), c = V.neo(i);
		this.m_rA = V.mulVec2(s, m.sub(this.m_localAnchorA, this.m_localCenterA)), this.m_rB = V.mulVec2(c, m.sub(this.m_localAnchorB, this.m_localCenterB));
		var l = this.m_invMassA, u = this.m_invMassB, d = this.m_invIA, f = this.m_invIB, p = new Rr();
		if (p.ex.x = l + u + this.m_rA.y * this.m_rA.y * d + this.m_rB.y * this.m_rB.y * f, p.ey.x = -this.m_rA.y * this.m_rA.x * d - this.m_rB.y * this.m_rB.x * f, p.ez.x = -this.m_rA.y * d - this.m_rB.y * f, p.ex.y = p.ey.x, p.ey.y = l + u + this.m_rA.x * this.m_rA.x * d + this.m_rB.x * this.m_rB.x * f, p.ez.y = this.m_rA.x * d + this.m_rB.x * f, p.ex.z = p.ez.x, p.ey.z = p.ez.y, p.ez.z = d + f, this.m_frequencyHz > 0) {
			p.getInverse22(this.m_mass);
			var h = d + f, g = h > 0 ? 1 / h : 0, _ = i - t - this.m_referenceAngle, v = 2 * ui * this.m_frequencyHz, y = 2 * g * this.m_dampingRatio * v, b = g * v * v, x = e.dt;
			this.m_gamma = x * (y + x * b), this.m_gamma = this.m_gamma == 0 ? 0 : 1 / this.m_gamma, this.m_bias = _ * x * b * this.m_gamma, h += this.m_gamma, this.m_mass.ez.z = h == 0 ? 0 : 1 / h;
		} else p.ez.z == 0 ? (p.getInverse22(this.m_mass), this.m_gamma = 0, this.m_bias = 0) : (p.getSymInverse33(this.m_mass), this.m_gamma = 0, this.m_bias = 0);
		if (e.warmStarting) {
			this.m_impulse.mul(e.dtRatio);
			var S = m.neo(this.m_impulse.x, this.m_impulse.y);
			n.subMul(l, S), r -= d * (m.crossVec2Vec2(this.m_rA, S) + this.m_impulse.z), a.addMul(u, S), o += f * (m.crossVec2Vec2(this.m_rB, S) + this.m_impulse.z);
		} else this.m_impulse.setZero();
		this.m_bodyA.c_velocity.v = n, this.m_bodyA.c_velocity.w = r, this.m_bodyB.c_velocity.v = a, this.m_bodyB.c_velocity.w = o;
	}, i.prototype.solveVelocityConstraints = function(e) {
		var t = this.m_bodyA.c_velocity.v, n = this.m_bodyA.c_velocity.w, r = this.m_bodyB.c_velocity.v, i = this.m_bodyB.c_velocity.w, a = this.m_invMassA, o = this.m_invMassB, s = this.m_invIA, c = this.m_invIB;
		if (this.m_frequencyHz > 0) {
			var l = i - n, u = -this.m_mass.ez.z * (l + this.m_bias + this.m_gamma * this.m_impulse.z);
			this.m_impulse.z += u, n -= s * u, i += c * u;
			var d = m.zero();
			d.addCombine(1, r, 1, m.crossNumVec2(i, this.m_rB)), d.subCombine(1, t, 1, m.crossNumVec2(n, this.m_rA));
			var f = m.neg(Rr.mulVec2(this.m_mass, d));
			this.m_impulse.x += f.x, this.m_impulse.y += f.y;
			var p = m.clone(f);
			t.subMul(a, p), n -= s * m.crossVec2Vec2(this.m_rA, p), r.addMul(o, p), i += c * m.crossVec2Vec2(this.m_rB, p);
		} else {
			var d = m.zero();
			d.addCombine(1, r, 1, m.crossNumVec2(i, this.m_rB)), d.subCombine(1, t, 1, m.crossNumVec2(n, this.m_rA));
			var l = i - n, h = new J(d.x, d.y, l), g = J.neg(Rr.mulVec3(this.m_mass, h));
			this.m_impulse.add(g);
			var p = m.neo(g.x, g.y);
			t.subMul(a, p), n -= s * (m.crossVec2Vec2(this.m_rA, p) + g.z), r.addMul(o, p), i += c * (m.crossVec2Vec2(this.m_rB, p) + g.z);
		}
		this.m_bodyA.c_velocity.v = t, this.m_bodyA.c_velocity.w = n, this.m_bodyB.c_velocity.v = r, this.m_bodyB.c_velocity.w = i;
	}, i.prototype.solvePositionConstraints = function(e) {
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyB.c_position.c, i = this.m_bodyB.c_position.a, a = V.neo(n), o = V.neo(i), s = this.m_invMassA, c = this.m_invMassB, l = this.m_invIA, u = this.m_invIB, d = V.mulVec2(a, m.sub(this.m_localAnchorA, this.m_localCenterA)), f = V.mulVec2(o, m.sub(this.m_localAnchorB, this.m_localCenterB)), p, h, g = new Rr();
		if (g.ex.x = s + c + d.y * d.y * l + f.y * f.y * u, g.ey.x = -d.y * d.x * l - f.y * f.x * u, g.ez.x = -d.y * l - f.y * u, g.ex.y = g.ey.x, g.ey.y = s + c + d.x * d.x * l + f.x * f.x * u, g.ez.y = d.x * l + f.x * u, g.ex.z = g.ez.x, g.ey.z = g.ez.y, g.ez.z = l + u, this.m_frequencyHz > 0) {
			var _ = m.zero();
			_.addCombine(1, r, 1, f), _.subCombine(1, t, 1, d), p = _.length(), h = 0;
			var v = m.neg(g.solve22(_));
			t.subMul(s, v), n -= l * m.crossVec2Vec2(d, v), r.addMul(c, v), i += u * m.crossVec2Vec2(f, v);
		} else {
			var _ = m.zero();
			_.addCombine(1, r, 1, f), _.subCombine(1, t, 1, d);
			var y = i - n - this.m_referenceAngle;
			p = _.length(), h = li(y);
			var x = new J(_.x, _.y, y), S = new J();
			if (g.ez.z > 0) S = J.neg(g.solve33(x));
			else {
				var C = m.neg(g.solve22(_));
				S.set(C.x, C.y, 0);
			}
			var v = m.neo(S.x, S.y);
			t.subMul(s, v), n -= l * (m.crossVec2Vec2(d, v) + S.z), r.addMul(c, v), i += u * (m.crossVec2Vec2(f, v) + S.z);
		}
		return this.m_bodyA.c_position.c = t, this.m_bodyA.c_position.a = n, this.m_bodyB.c_position.c = r, this.m_bodyB.c_position.a = i, p <= b.linearSlop && h <= b.angularSlop;
	}, i.TYPE = "weld-joint", i;
})(it), pi = Math.abs, mi = Math.PI, hi = {
	enableMotor: !1,
	maxMotorTorque: 0,
	motorSpeed: 0,
	frequencyHz: 2,
	dampingRatio: .7
}, gi = (function(e) {
	t(i, e);
	function i(t, n, a, o, s) {
		var c = this;
		return c instanceof i ? (t = r(t, hi), c = e.call(this, t, n, a) || this, n = c.m_bodyA, a = c.m_bodyB, c.m_ax = m.zero(), c.m_ay = m.zero(), c.m_type = i.TYPE, c.m_localAnchorA = m.clone(o ? n.getLocalPoint(o) : t.localAnchorA || m.zero()), c.m_localAnchorB = m.clone(o ? a.getLocalPoint(o) : t.localAnchorB || m.zero()), m.isValid(s) ? c.m_localXAxisA = n.getLocalVector(s) : m.isValid(t.localAxisA) ? c.m_localXAxisA = m.clone(t.localAxisA) : m.isValid(t.localAxis) ? c.m_localXAxisA = m.clone(t.localAxis) : c.m_localXAxisA = m.neo(1, 0), c.m_localYAxisA = m.crossNumVec2(1, c.m_localXAxisA), c.m_mass = 0, c.m_impulse = 0, c.m_motorMass = 0, c.m_motorImpulse = 0, c.m_springMass = 0, c.m_springImpulse = 0, c.m_maxMotorTorque = t.maxMotorTorque, c.m_motorSpeed = t.motorSpeed, c.m_enableMotor = t.enableMotor, c.m_frequencyHz = t.frequencyHz, c.m_dampingRatio = t.dampingRatio, c.m_bias = 0, c.m_gamma = 0, c) : new i(t, n, a, o, s);
	}
	return i.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			enableMotor: this.m_enableMotor,
			maxMotorTorque: this.m_maxMotorTorque,
			motorSpeed: this.m_motorSpeed,
			frequencyHz: this.m_frequencyHz,
			dampingRatio: this.m_dampingRatio,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			localAxisA: this.m_localXAxisA
		};
	}, i._deserialize = function(e, t, r) {
		return e = n({}, e), e.bodyA = r(H, e.bodyA, t), e.bodyB = r(H, e.bodyB, t), new i(e);
	}, i.prototype._reset = function(e) {
		e.anchorA ? this.m_localAnchorA.setVec2(this.m_bodyA.getLocalPoint(e.anchorA)) : e.localAnchorA && this.m_localAnchorA.setVec2(e.localAnchorA), e.anchorB ? this.m_localAnchorB.setVec2(this.m_bodyB.getLocalPoint(e.anchorB)) : e.localAnchorB && this.m_localAnchorB.setVec2(e.localAnchorB), e.localAxisA && (this.m_localXAxisA.setVec2(e.localAxisA), this.m_localYAxisA.setVec2(m.crossNumVec2(1, e.localAxisA))), e.enableMotor !== void 0 && (this.m_enableMotor = e.enableMotor), Number.isFinite(e.maxMotorTorque) && (this.m_maxMotorTorque = e.maxMotorTorque), Number.isFinite(e.motorSpeed) && (this.m_motorSpeed = e.motorSpeed), Number.isFinite(e.frequencyHz) && (this.m_frequencyHz = e.frequencyHz), Number.isFinite(e.dampingRatio) && (this.m_dampingRatio = e.dampingRatio);
	}, i.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	}, i.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	}, i.prototype.getLocalAxisA = function() {
		return this.m_localXAxisA;
	}, i.prototype.getJointTranslation = function() {
		var e = this.m_bodyA, t = this.m_bodyB, n = e.getWorldPoint(this.m_localAnchorA), r = t.getWorldPoint(this.m_localAnchorB), i = m.sub(r, n), a = e.getWorldVector(this.m_localXAxisA);
		return m.dot(i, a);
	}, i.prototype.getJointSpeed = function() {
		var e = this.m_bodyA.m_angularVelocity;
		return this.m_bodyB.m_angularVelocity - e;
	}, i.prototype.isMotorEnabled = function() {
		return this.m_enableMotor;
	}, i.prototype.enableMotor = function(e) {
		e != this.m_enableMotor && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_enableMotor = e);
	}, i.prototype.setMotorSpeed = function(e) {
		e != this.m_motorSpeed && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_motorSpeed = e);
	}, i.prototype.getMotorSpeed = function() {
		return this.m_motorSpeed;
	}, i.prototype.setMaxMotorTorque = function(e) {
		e != this.m_maxMotorTorque && (this.m_bodyA.setAwake(!0), this.m_bodyB.setAwake(!0), this.m_maxMotorTorque = e);
	}, i.prototype.getMaxMotorTorque = function() {
		return this.m_maxMotorTorque;
	}, i.prototype.getMotorTorque = function(e) {
		return e * this.m_motorImpulse;
	}, i.prototype.setSpringFrequencyHz = function(e) {
		this.m_frequencyHz = e;
	}, i.prototype.getSpringFrequencyHz = function() {
		return this.m_frequencyHz;
	}, i.prototype.setSpringDampingRatio = function(e) {
		this.m_dampingRatio = e;
	}, i.prototype.getSpringDampingRatio = function() {
		return this.m_dampingRatio;
	}, i.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	}, i.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	}, i.prototype.getReactionForce = function(e) {
		return m.combine(this.m_impulse, this.m_ay, this.m_springImpulse, this.m_ax).mul(e);
	}, i.prototype.getReactionTorque = function(e) {
		return e * this.m_motorImpulse;
	}, i.prototype.initVelocityConstraints = function(e) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter, this.m_localCenterB = this.m_bodyB.m_sweep.localCenter, this.m_invMassA = this.m_bodyA.m_invMass, this.m_invMassB = this.m_bodyB.m_invMass, this.m_invIA = this.m_bodyA.m_invI, this.m_invIB = this.m_bodyB.m_invI;
		var t = this.m_invMassA, n = this.m_invMassB, r = this.m_invIA, i = this.m_invIB, a = this.m_bodyA.c_position.c, o = this.m_bodyA.c_position.a, s = this.m_bodyA.c_velocity.v, c = this.m_bodyA.c_velocity.w, l = this.m_bodyB.c_position.c, u = this.m_bodyB.c_position.a, d = this.m_bodyB.c_velocity.v, f = this.m_bodyB.c_velocity.w, p = V.neo(o), h = V.neo(u), g = V.mulVec2(p, m.sub(this.m_localAnchorA, this.m_localCenterA)), _ = V.mulVec2(h, m.sub(this.m_localAnchorB, this.m_localCenterB)), v = m.zero();
		if (v.addCombine(1, l, 1, _), v.subCombine(1, a, 1, g), this.m_ay = V.mulVec2(p, this.m_localYAxisA), this.m_sAy = m.crossVec2Vec2(m.add(v, g), this.m_ay), this.m_sBy = m.crossVec2Vec2(_, this.m_ay), this.m_mass = t + n + r * this.m_sAy * this.m_sAy + i * this.m_sBy * this.m_sBy, this.m_mass > 0 && (this.m_mass = 1 / this.m_mass), this.m_springMass = 0, this.m_bias = 0, this.m_gamma = 0, this.m_frequencyHz > 0) {
			this.m_ax = V.mulVec2(p, this.m_localXAxisA), this.m_sAx = m.crossVec2Vec2(m.add(v, g), this.m_ax), this.m_sBx = m.crossVec2Vec2(_, this.m_ax);
			var y = t + n + r * this.m_sAx * this.m_sAx + i * this.m_sBx * this.m_sBx;
			if (y > 0) {
				this.m_springMass = 1 / y;
				var b = m.dot(v, this.m_ax), x = 2 * mi * this.m_frequencyHz, S = 2 * this.m_springMass * this.m_dampingRatio * x, C = this.m_springMass * x * x, w = e.dt;
				this.m_gamma = w * (S + w * C), this.m_gamma > 0 && (this.m_gamma = 1 / this.m_gamma), this.m_bias = b * w * C * this.m_gamma, this.m_springMass = y + this.m_gamma, this.m_springMass > 0 && (this.m_springMass = 1 / this.m_springMass);
			}
		} else this.m_springImpulse = 0;
		if (this.m_enableMotor ? (this.m_motorMass = r + i, this.m_motorMass > 0 && (this.m_motorMass = 1 / this.m_motorMass)) : (this.m_motorMass = 0, this.m_motorImpulse = 0), e.warmStarting) {
			this.m_impulse *= e.dtRatio, this.m_springImpulse *= e.dtRatio, this.m_motorImpulse *= e.dtRatio;
			var T = m.combine(this.m_impulse, this.m_ay, this.m_springImpulse, this.m_ax), E = this.m_impulse * this.m_sAy + this.m_springImpulse * this.m_sAx + this.m_motorImpulse, D = this.m_impulse * this.m_sBy + this.m_springImpulse * this.m_sBx + this.m_motorImpulse;
			s.subMul(this.m_invMassA, T), c -= this.m_invIA * E, d.addMul(this.m_invMassB, T), f += this.m_invIB * D;
		} else this.m_impulse = 0, this.m_springImpulse = 0, this.m_motorImpulse = 0;
		this.m_bodyA.c_velocity.v.setVec2(s), this.m_bodyA.c_velocity.w = c, this.m_bodyB.c_velocity.v.setVec2(d), this.m_bodyB.c_velocity.w = f;
	}, i.prototype.solveVelocityConstraints = function(e) {
		var t = this.m_invMassA, n = this.m_invMassB, r = this.m_invIA, i = this.m_invIB, a = this.m_bodyA.c_velocity.v, o = this.m_bodyA.c_velocity.w, s = this.m_bodyB.c_velocity.v, l = this.m_bodyB.c_velocity.w, u = m.dot(this.m_ax, s) - m.dot(this.m_ax, a) + this.m_sBx * l - this.m_sAx * o, d = -this.m_springMass * (u + this.m_bias + this.m_gamma * this.m_springImpulse);
		this.m_springImpulse += d;
		var f = m.mulNumVec2(d, this.m_ax), p = d * this.m_sAx, h = d * this.m_sBx;
		a.subMul(t, f), o -= r * p, s.addMul(n, f), l += i * h;
		var u = l - o - this.m_motorSpeed, d = -this.m_motorMass * u, g = this.m_motorImpulse, _ = e.dt * this.m_maxMotorTorque;
		this.m_motorImpulse = c(this.m_motorImpulse + d, -_, _), d = this.m_motorImpulse - g, o -= r * d, l += i * d;
		var u = m.dot(this.m_ay, s) - m.dot(this.m_ay, a) + this.m_sBy * l - this.m_sAy * o, d = -this.m_mass * u;
		this.m_impulse += d;
		var f = m.mulNumVec2(d, this.m_ay), p = d * this.m_sAy, h = d * this.m_sBy;
		a.subMul(t, f), o -= r * p, s.addMul(n, f), l += i * h, this.m_bodyA.c_velocity.v.setVec2(a), this.m_bodyA.c_velocity.w = o, this.m_bodyB.c_velocity.v.setVec2(s), this.m_bodyB.c_velocity.w = l;
	}, i.prototype.solvePositionConstraints = function(e) {
		var t = this.m_bodyA.c_position.c, n = this.m_bodyA.c_position.a, r = this.m_bodyB.c_position.c, i = this.m_bodyB.c_position.a, a = V.neo(n), o = V.neo(i), s = V.mulVec2(a, m.sub(this.m_localAnchorA, this.m_localCenterA)), c = V.mulVec2(o, m.sub(this.m_localAnchorB, this.m_localCenterB)), l = m.zero();
		l.addCombine(1, r, 1, c), l.subCombine(1, t, 1, s);
		var u = V.mulVec2(a, this.m_localYAxisA), d = m.crossVec2Vec2(m.add(l, s), u), f = m.crossVec2Vec2(c, u), p = m.dot(l, u), h = this.m_invMassA + this.m_invMassB + this.m_invIA * this.m_sAy * this.m_sAy + this.m_invIB * this.m_sBy * this.m_sBy, g = h == 0 ? 0 : -p / h, _ = m.mulNumVec2(g, u), v = g * d, y = g * f;
		return t.subMul(this.m_invMassA, _), n -= this.m_invIA * v, r.addMul(this.m_invMassB, _), i += this.m_invIB * y, this.m_bodyA.c_position.c.setVec2(t), this.m_bodyA.c_position.a = n, this.m_bodyB.c_position.c.setVec2(r), this.m_bodyB.c_position.a = i, pi(p) <= b.linearSlop;
	}, i.TYPE = "wheel-joint", i;
})(it), Y, _i = 0, vi = {
	World: dr,
	Body: H,
	Joint: it,
	Fixture: qe,
	Shape: Ve
}, yi = {
	Vec2: m,
	Vec3: J,
	World: dr,
	Body: H,
	Joint: it,
	Fixture: qe,
	Shape: Ve
}, bi = (Y = {}, Y[H.STATIC] = H, Y[H.DYNAMIC] = H, Y[H.KINEMATIC] = H, Y[_r.TYPE] = _r, Y[Er.TYPE] = Er, Y[mr.TYPE] = mr, Y[jr.TYPE] = jr, Y[Fr.TYPE] = Fr, Y[Lr.TYPE] = Lr, Y[Xr.TYPE] = Xr, Y[Qr.TYPE] = Qr, Y[ti.TYPE] = ti, Y[Jr.TYPE] = Jr, Y[ii.TYPE] = ii, Y[Hr.TYPE] = Hr, Y[ci.TYPE] = ci, Y[fi.TYPE] = fi, Y[gi.TYPE] = gi, Y), xi = {
	rootClass: dr,
	preSerialize: function(e) {
		return e;
	},
	postSerialize: function(e, t) {
		return e;
	},
	preDeserialize: function(e) {
		return e;
	},
	postDeserialize: function(e, t) {
		return e;
	}
}, Si = /* @__PURE__ */ (function() {
	function e(e) {
		var t = this;
		this.toJson = function(e) {
			var n = t.options.preSerialize, r = t.options.postSerialize, i = [], a = [e], o = {};
			function s(e, t) {
				if (e.__sid = e.__sid || ++_i, !o[e.__sid]) {
					a.push(e);
					var n = {
						refIndex: i.length + a.length,
						refType: t
					};
					o[e.__sid] = n;
				}
				return o[e.__sid];
			}
			function c(e) {
				e = n(e);
				var t = e._serialize();
				return t = r(t, e), t;
			}
			function l(e, t) {
				if (t === void 0 && (t = !1), typeof e != "object" || !e) return e;
				if (typeof e._serialize == "function") {
					if (!t) {
						for (var n in vi) if (e instanceof vi[n]) return s(e, n);
					}
					e = c(e);
				}
				if (Array.isArray(e)) {
					for (var r = [], i = 0; i < e.length; i++) r[i] = l(e[i]);
					e = r;
				} else {
					var r = {};
					for (var i in e) e.hasOwnProperty(i) && (r[i] = l(e[i]));
					e = r;
				}
				return e;
			}
			for (; a.length;) {
				var u = l(a.shift(), !0);
				i.push(u);
			}
			return i;
		}, this.fromJson = function(e) {
			var n = t.options.preDeserialize, r = t.options.postDeserialize, i = t.options.rootClass, a = {};
			function o(e, t, i) {
				if (e && e._deserialize || (e = bi[t.type]), e && e._deserialize) {
					t = n(t);
					var a = (0, e._deserialize)(t, i, s);
					return a = r(a, t), a;
				}
			}
			function s(t, n, r) {
				if (!(n.refIndex && n.refType)) return o(t, n, r);
				var i = n;
				yi[i.refType] && (t = yi[i.refType]);
				var s = i.refIndex;
				if (!a[s]) {
					var c = e[s];
					a[s] = o(t, c, r);
				}
				return a[s];
			}
			return o(i, e[0], null);
		}, this.options = n(n({}, xi), e);
	}
	return e;
})(), Ci = new Si({ rootClass: dr });
Si.fromJson = Ci.fromJson, Si.toJson = Ci.toJson, (function() {
	function e() {}
	return e.mount = function(e) {
		throw Error("Not implemented");
	}, e.start = function(t) {
		var n = e.mount();
		return n.start(t), n;
	}, e;
})();
var wi = (function(e) {
	t(n, e);
	function n(t, r, i, a) {
		var o = this;
		return o instanceof n ? (o = e.call(this) || this, o._setAsBox(t, r, i, a), o) : new n(t, r, i, a);
	}
	return n.TYPE = "polygon", n;
})(Er);
lr.addType(jr.TYPE, jr.TYPE, Ti);
function Ti(e, t, n, r, i, a, o) {
	Oi(e, n.getShape(), t, a.getShape(), i);
}
var Ei = j(0, 0), Di = j(0, 0), Oi = function(e, t, n, r, i) {
	e.pointCount = 0, B(Ei, n, t.m_p), B(Di, i, r.m_p);
	var a = ve(Di, Ei), o = t.m_radius + r.m_radius;
	a > o * o || (e.type = W.e_circles, N(e.localPoint, t.m_p), P(e.localNormal), e.pointCount = 1, N(e.points[0].localPoint, r.m_p), e.points[0].id.setFeatures(0, G.e_vertex, 0, G.e_vertex));
};
lr.addType(mr.TYPE, jr.TYPE, ki), lr.addType(_r.TYPE, jr.TYPE, Ai);
function ki(e, t, n, r, i, a, o) {
	Li(e, n.getShape(), t, a.getShape(), i);
}
function Ai(e, t, n, r, i, a, o) {
	var s = n.getShape(), c = new mr();
	s.getChildEdge(c, r), Li(e, c, t, a.getShape(), i);
}
var ji = j(0, 0), Mi = j(0, 0), Ni = j(0, 0), Pi = j(0, 0), Fi = j(0, 0), Ii = j(0, 0), Li = function(e, t, n, r, i) {
	e.pointCount = 0, Ee(Pi, i, n, r.m_p);
	var a = t.m_vertex1, o = t.m_vertex2;
	F(ji, o, a);
	var s = z(ji, o) - z(ji, Pi), c = z(ji, Pi) - z(ji, a), l = t.m_radius + r.m_radius;
	if (c <= 0) {
		if (N(Fi, a), ve(Pi, a) > l * l) return;
		if (t.m_hasVertex0) {
			var u = t.m_vertex0, d = a;
			if (F(Mi, d, u), z(Mi, d) - z(Mi, Pi) > 0) return;
		}
		e.type = W.e_circles, P(e.localNormal), N(e.localPoint, Fi), e.pointCount = 1, N(e.points[0].localPoint, r.m_p), e.points[0].id.setFeatures(0, G.e_vertex, 0, G.e_vertex);
	} else if (s <= 0) {
		if (N(Fi, o), ve(Pi, Fi) > l * l) return;
		if (t.m_hasVertex3) {
			var f = t.m_vertex3, p = o;
			if (F(Ni, f, p), z(Ni, Pi) - z(Ni, p) > 0) return;
		}
		e.type = W.e_circles, P(e.localNormal), N(e.localPoint, Fi), e.pointCount = 1, N(e.points[0].localPoint, r.m_p), e.points[0].id.setFeatures(1, G.e_vertex, 0, G.e_vertex);
	} else {
		var m = ge(ji);
		L(Fi, s / m, a, c / m, o), ve(Pi, Fi) > l * l || (he(Ii, 1, ji), z(Ii, Pi) - z(Ii, a) < 0 && ie(Ii), pe(Ii), e.type = W.e_faceA, N(e.localNormal, Ii), N(e.localPoint, a), e.pointCount = 1, N(e.points[0].localPoint, r.m_p), e.points[0].id.setFeatures(0, G.e_face, 0, G.e_vertex));
	}
}, Ri = [new xn(), new xn()], zi = [new xn(), new xn()], Bi = [new xn(), new xn()], Vi = j(0, 0), Hi = j(0, 0), Ui = j(0, 0), Wi = Ce(0, 0, 0), Gi = j(0, 0), Ki = j(0, 0), qi = j(0, 0), Ji = j(0, 0), Yi = j(0, 0), Xi = j(0, 0), Zi = j(0, 0), Qi = j(0, 0);
lr.addType(Er.TYPE, Er.TYPE, $i);
function $i(e, t, n, r, i, a, o) {
	ra(e, n.getShape(), t, a.getShape(), i);
}
function ea(e, t, n, r, i) {
	var a = e.m_count, o = n.m_count, s = e.m_normals, c = e.m_vertices, l = n.m_vertices;
	De(Wi, r, t);
	for (var u = 0, d = -1e400, f = 0; f < a; ++f) {
		be(Ui, Wi.q, s[f]), B(Hi, Wi, c[f]);
		for (var p = 1e400, m = 0; m < o; ++m) {
			var h = z(Ui, l[m]) - z(Ui, Hi);
			h < p && (p = h);
		}
		p > d && (d = p, u = f);
	}
	i.maxSeparation = d, i.bestIndex = u;
}
function ta(e, t, n, r, i, a) {
	var o = t.m_normals, s = i.m_count, c = i.m_vertices, l = i.m_normals;
	Se(Qi, a.q, n.q, o[r]);
	for (var u = 0, d = 1e400, f = 0; f < s; ++f) {
		var p = z(Qi, l[f]);
		p < d && (d = p, u = f);
	}
	var m = u, h = m + 1 < s ? m + 1 : 0;
	B(e[0].v, a, c[m]), e[0].id.setFeatures(r, G.e_face, m, G.e_vertex), B(e[1].v, a, c[h]), e[1].id.setFeatures(r, G.e_face, h, G.e_vertex);
}
var na = {
	maxSeparation: 0,
	bestIndex: 0
}, ra = function(e, t, n, r, i) {
	e.pointCount = 0;
	var a = t.m_radius + r.m_radius;
	ea(t, n, r, i, na);
	var o = na.bestIndex, s = na.maxSeparation;
	if (!(s > a)) {
		ea(r, i, t, n, na);
		var c = na.bestIndex, l = na.maxSeparation;
		if (!(l > a)) {
			var u, d, f, p, m, h;
			l > s + .1 * b.linearSlop ? (u = r, d = t, f = i, p = n, m = c, e.type = W.e_faceB, h = !0) : (u = t, d = r, f = n, p = i, m = o, e.type = W.e_faceA, h = !1), Ri[0].recycle(), Ri[1].recycle(), ta(Ri, u, f, m, d, p);
			var g = u.m_count, _ = u.m_vertices, v = m, y = m + 1 < g ? m + 1 : 0;
			N(Gi, _[v]), N(Ki, _[y]), F(qi, Ki, Gi), pe(qi), me(Ji, qi, 1), L(Yi, .5, Gi, .5, Ki), be(Xi, f.q, qi), me(Zi, Xi, 1), B(Gi, f, Gi), B(Ki, f, Ki);
			var x = z(Zi, Gi), S = -z(Xi, Gi) + a, C = z(Xi, Ki) + a;
			if (zi[0].recycle(), zi[1].recycle(), Bi[0].recycle(), Bi[1].recycle(), M(Vi, -Xi.x, -Xi.y), !(Dn(zi, Ri, Vi, S, v) < 2) && (M(Vi, Xi.x, Xi.y), !(Dn(Bi, zi, Vi, C, y) < 2))) {
				N(e.localNormal, Ji), N(e.localPoint, Yi);
				for (var w = 0, T = 0; T < Bi.length; ++T) if (z(Zi, Bi[T].v) - x <= a) {
					var E = e.points[w];
					Te(E.localPoint, p, Bi[T].v), E.id.set(Bi[T].id), h && E.id.swapFeatures(), ++w;
				}
				e.pointCount = w;
			}
		}
	}
};
lr.addType(Er.TYPE, jr.TYPE, ia);
function ia(e, t, n, r, i, a, o) {
	sa(e, n.getShape(), t, a.getShape(), i);
}
var aa = j(0, 0), oa = j(0, 0), sa = function(e, t, n, r, i) {
	e.pointCount = 0, Ee(aa, i, n, r.m_p);
	for (var o = 0, s = -1e400, c = t.m_radius + r.m_radius, l = t.m_count, u = t.m_vertices, d = t.m_normals, f = 0; f < l; ++f) {
		var p = z(d[f], aa) - z(d[f], u[f]);
		if (p > c) return;
		p > s && (s = p, o = f);
	}
	var m = o, h = m + 1 < l ? m + 1 : 0, g = u[m], _ = u[h];
	if (s < a) e.pointCount = 1, e.type = W.e_faceA, N(e.localNormal, d[o]), L(e.localPoint, .5, g, .5, _), N(e.points[0].localPoint, r.m_p), e.points[0].id.setFeatures(0, G.e_vertex, 0, G.e_vertex);
	else {
		var v = z(aa, _) - z(aa, g) - z(g, _) + z(g, g), y = z(aa, g) - z(aa, _) - z(_, g) + z(_, _);
		if (v <= 0) {
			if (ve(aa, g) > c * c) return;
			e.pointCount = 1, e.type = W.e_faceA, F(e.localNormal, aa, g), pe(e.localNormal), N(e.localPoint, g), N(e.points[0].localPoint, r.m_p), e.points[0].id.setFeatures(0, G.e_vertex, 0, G.e_vertex);
		} else if (y <= 0) {
			if (ve(aa, _) > c * c) return;
			e.pointCount = 1, e.type = W.e_faceA, F(e.localNormal, aa, _), pe(e.localNormal), N(e.localPoint, _), N(e.points[0].localPoint, r.m_p), e.points[0].id.setFeatures(0, G.e_vertex, 0, G.e_vertex);
		} else {
			if (L(oa, .5, g, .5, _), z(aa, d[m]) - z(oa, d[m]) > c) return;
			e.pointCount = 1, e.type = W.e_faceA, N(e.localNormal, d[m]), N(e.localPoint, oa), N(e.points[0].localPoint, r.m_p), e.points[0].id.setFeatures(0, G.e_vertex, 0, G.e_vertex);
		}
	}
}, ca = Math.min;
lr.addType(mr.TYPE, Er.TYPE, la), lr.addType(_r.TYPE, Er.TYPE, da);
function la(e, t, n, r, i, a, o) {
	Pa(e, n.getShape(), t, a.getShape(), i);
}
var ua = new mr();
function da(e, t, n, r, i, a, o) {
	n.getShape().getChildEdge(ua, r), Pa(e, ua, t, a.getShape(), i);
}
var fa;
(function(e) {
	e[e.e_unknown = -1] = "e_unknown", e[e.e_edgeA = 1] = "e_edgeA", e[e.e_edgeB = 2] = "e_edgeB";
})(fa ||= {});
var pa;
(function(e) {
	e[e.e_isolated = 0] = "e_isolated", e[e.e_concave = 1] = "e_concave", e[e.e_convex = 2] = "e_convex";
})(pa ||= {});
var ma = /* @__PURE__ */ (function() {
	function e() {}
	return e;
})(), ha = /* @__PURE__ */ (function() {
	function e() {
		this.vertices = [], this.normals = [], this.count = 0;
		for (var e = 0; e < b.maxPolygonVertices; e++) this.vertices.push(j(0, 0)), this.normals.push(j(0, 0));
	}
	return e;
})(), ga = (function() {
	function e() {
		this.v1 = j(0, 0), this.v2 = j(0, 0), this.normal = j(0, 0), this.sideNormal1 = j(0, 0), this.sideNormal2 = j(0, 0);
	}
	return e.prototype.recycle = function() {
		P(this.v1), P(this.v2), P(this.normal), P(this.sideNormal1), P(this.sideNormal2);
	}, e;
})(), _a = [new xn(), new xn()], va = [new xn(), new xn()], ya = [new xn(), new xn()], ba = new ma(), xa = new ma(), Sa = new ha(), X = new ga(), Ca = j(0, 0), wa = j(0, 0), Ta = j(0, 0), Ea = j(0, 0), Da = Ce(0, 0, 0), Z = j(0, 0), Oa = j(0, 0), Q = j(0, 0), ka = j(0, 0), Aa = j(0, 0), ja = j(0, 0), Ma = j(0, 0), Na = j(0, 0), Pa = function(e, t, n, r, i) {
	De(Da, n, i), B(Ca, Da, r.m_centroid);
	var a = t.m_vertex0, o = t.m_vertex1, s = t.m_vertex2, c = t.m_vertex3, l = t.m_hasVertex0, u = t.m_hasVertex3;
	F(Ta, s, o), pe(Ta), M(Q, Ta.y, -Ta.x);
	var d = z(Q, Ca) - z(Q, o), f = 0, p = 0, h = !1, g = !1;
	P(Oa), P(ka), l && (F(wa, o, a), pe(wa), M(Oa, wa.y, -wa.x), h = R(wa, Ta) >= 0, f = m.dot(Oa, Ca) - m.dot(Oa, a)), u && (F(Ea, c, s), pe(Ea), M(ka, Ea.y, -Ea.x), g = m.crossVec2Vec2(Ta, Ea) > 0, p = m.dot(ka, Ca) - m.dot(ka, s));
	var _;
	P(Z), P(Aa), P(ja), l && u ? h && g ? (_ = f >= 0 || d >= 0 || p >= 0, _ ? (N(Z, Q), N(Aa, Oa), N(ja, ka)) : (I(Z, -1, Q), I(Aa, -1, Q), I(ja, -1, Q))) : h ? (_ = f >= 0 || d >= 0 && p >= 0, _ ? (N(Z, Q), N(Aa, Oa), N(ja, Q)) : (I(Z, -1, Q), I(Aa, -1, ka), I(ja, -1, Q))) : g ? (_ = p >= 0 || f >= 0 && d >= 0, _ ? (N(Z, Q), N(Aa, Q), N(ja, ka)) : (I(Z, -1, Q), I(Aa, -1, Q), I(ja, -1, Oa))) : (_ = f >= 0 && d >= 0 && p >= 0, _ ? (N(Z, Q), N(Aa, Q), N(ja, Q)) : (I(Z, -1, Q), I(Aa, -1, ka), I(ja, -1, Oa))) : l ? h ? (_ = f >= 0 || d >= 0, _ ? (N(Z, Q), N(Aa, Oa), I(ja, -1, Q)) : (I(Z, -1, Q), N(Aa, Q), I(ja, -1, Q))) : (_ = f >= 0 && d >= 0, _ ? (N(Z, Q), N(Aa, Q), I(ja, -1, Q)) : (I(Z, -1, Q), N(Aa, Q), I(ja, -1, Oa))) : u ? g ? (_ = d >= 0 || p >= 0, _ ? (N(Z, Q), I(Aa, -1, Q), N(ja, ka)) : (I(Z, -1, Q), I(Aa, -1, Q), N(ja, Q))) : (_ = d >= 0 && p >= 0, _ ? (N(Z, Q), I(Aa, -1, Q), N(ja, Q)) : (I(Z, -1, Q), I(Aa, -1, ka), N(ja, Q))) : (_ = d >= 0, _ ? (N(Z, Q), I(Aa, -1, Q), I(ja, -1, Q)) : (I(Z, -1, Q), N(Aa, Q), N(ja, Q))), Sa.count = r.m_count;
	for (var v = 0; v < r.m_count; ++v) B(Sa.vertices[v], Da, r.m_vertices[v]), be(Sa.normals[v], Da.q, r.m_normals[v]);
	var y = r.m_radius + t.m_radius;
	e.pointCount = 0, ba.type = fa.e_edgeA, ba.index = +!_, ba.separation = 1e400;
	for (var v = 0; v < Sa.count; ++v) {
		var x = z(Z, Sa.vertices[v]) - z(Z, o);
		x < ba.separation && (ba.separation = x);
	}
	if (ba.type != fa.e_unknown && !(ba.separation > y)) {
		xa.type = fa.e_unknown, xa.index = -1, xa.separation = -1e400, M(Ma, -Z.y, Z.x);
		for (var v = 0; v < Sa.count; ++v) {
			I(Na, -1, Sa.normals[v]);
			var x = ca(z(Na, Sa.vertices[v]) - z(Na, o), z(Na, Sa.vertices[v]) - z(Na, s));
			if (x > y) {
				xa.type = fa.e_edgeB, xa.index = v, xa.separation = x;
				break;
			}
			if (z(Na, Ma) >= 0) {
				if (z(Na, Z) - z(ja, Z) < -b.angularSlop) continue;
			} else if (z(Na, Z) - z(Aa, Z) < -b.angularSlop) continue;
			x > xa.separation && (xa.type = fa.e_edgeB, xa.index = v, xa.separation = x);
		}
		if (!(xa.type != fa.e_unknown && xa.separation > y)) {
			var S = xa.type == fa.e_unknown ? ba : xa.separation > .98 * ba.separation + .001 ? xa : ba;
			if (ya[0].recycle(), ya[1].recycle(), S.type == fa.e_edgeA) {
				e.type = W.e_faceA;
				for (var C = 0, w = z(Z, Sa.normals[0]), v = 1; v < Sa.count; ++v) {
					var T = z(Z, Sa.normals[v]);
					T < w && (w = T, C = v);
				}
				var E = C, D = E + 1 < Sa.count ? E + 1 : 0;
				N(ya[0].v, Sa.vertices[E]), ya[0].id.setFeatures(0, G.e_face, E, G.e_vertex), N(ya[1].v, Sa.vertices[D]), ya[1].id.setFeatures(0, G.e_face, D, G.e_vertex), _ ? (X.i1 = 0, X.i2 = 1, N(X.v1, o), N(X.v2, s), N(X.normal, Q)) : (X.i1 = 1, X.i2 = 0, N(X.v1, s), N(X.v2, o), I(X.normal, -1, Q));
			} else e.type = W.e_faceB, N(ya[0].v, o), ya[0].id.setFeatures(S.index, G.e_face, 0, G.e_vertex), N(ya[1].v, s), ya[1].id.setFeatures(S.index, G.e_face, 1, G.e_vertex), X.i1 = S.index, X.i2 = X.i1 + 1 < Sa.count ? X.i1 + 1 : 0, N(X.v1, Sa.vertices[X.i1]), N(X.v2, Sa.vertices[X.i2]), N(X.normal, Sa.normals[X.i1]);
			if (M(X.sideNormal1, X.normal.y, -X.normal.x), M(X.sideNormal2, -X.sideNormal1.x, -X.sideNormal1.y), X.sideOffset1 = z(X.sideNormal1, X.v1), X.sideOffset2 = z(X.sideNormal2, X.v2), _a[0].recycle(), _a[1].recycle(), va[0].recycle(), va[1].recycle(), !(Dn(_a, ya, X.sideNormal1, X.sideOffset1, X.i1) < b.maxManifoldPoints) && !(Dn(va, _a, X.sideNormal2, X.sideOffset2, X.i2) < b.maxManifoldPoints)) {
				S.type == fa.e_edgeA ? (N(e.localNormal, X.normal), N(e.localPoint, X.v1)) : (N(e.localNormal, r.m_normals[X.i1]), N(e.localPoint, r.m_vertices[X.i1]));
				for (var O = 0, v = 0; v < b.maxManifoldPoints; ++v) if (z(X.normal, va[v].v) - z(X.normal, X.v1) <= y) {
					var k = e.points[O];
					S.type == fa.e_edgeA ? (Te(k.localPoint, Da, va[v].v), k.id.set(va[v].id)) : (N(k.localPoint, va[v].v), k.id.set(va[v].id), k.id.swapFeatures()), ++O;
				}
				e.pointCount = O;
			}
		}
	}
};
(function() {
	function e(e, t) {
		this._refMap = {}, this._map = {}, this._xmap = {}, this._data = [], this._entered = [], this._exited = [], this._key = e, this._listener = t;
	}
	return e.prototype.update = function(e) {
		if (!Array.isArray(e)) throw "Invalid data: " + e;
		this._entered.length = 0, this._exited.length = 0, this._data.length = e.length;
		for (var t = 0; t < e.length; t++) if (typeof e[t] == "object" && e[t] !== null) {
			var n = e[t], r = this._key(n);
			this._map[r] ? delete this._map[r] : this._entered.push(n), this._data[t] = n, this._xmap[r] = n;
		}
		for (var r in this._map) this._exited.push(this._map[r]), delete this._map[r];
		var i = this._map;
		this._map = this._xmap, this._xmap = i;
		for (var t = 0; t < this._exited.length; t++) {
			var n = this._exited[t], a = this._key(n), o = this._refMap[a];
			this._listener.exit(n, o), delete this._refMap[a];
		}
		for (var t = 0; t < this._entered.length; t++) {
			var n = this._entered[t], a = this._key(n), o = this._listener.enter(n);
			o && (this._refMap[a] = o);
		}
		for (var t = 0; t < this._data.length; t++) if (typeof e[t] == "object" && e[t] !== null) {
			var n = this._data[t], a = this._key(n), o = this._refMap[a];
			this._listener.update(n, o);
		}
		this._entered.length = 0, this._exited.length = 0, this._data.length = 0;
	}, e.prototype.ref = function(e) {
		return this._refMap[this._key(e)];
	}, e;
})();
// src/geometry/poly.ts
var Fa = (e, t) => Math.hypot(e[0] - t[0], e[1] - t[1]);
function Ia(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return t / 2;
}
function La(e) {
	let t = 0, n = 0;
	for (let r of e) t += r[0], n += r[1];
	return [t / e.length, n / e.length];
}
function Ra(e) {
	let t = Ia(e);
	if (Math.abs(t) < 1e-9) return La(e);
	let n = 0, r = 0;
	for (let t = 0; t < e.length; t++) {
		let i = e[t], a = e[(t + 1) % e.length], o = i[0] * a[1] - a[0] * i[1];
		n += (i[0] + a[0]) * o, r += (i[1] + a[1]) * o;
	}
	return [n / (6 * t), r / (6 * t)];
}
function za(e, t, n) {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i, o = a === 0 ? 0 : Math.max(0, Math.min(1, ((e[0] - t[0]) * r + (e[1] - t[1]) * i) / a));
	return Math.hypot(e[0] - t[0] - r * o, e[1] - t[1] - i * o);
}
function Ba(e, t, n = !1) {
	if (t.length === 1) return Fa(e, t[0]);
	let r = 1e400, i = n ? t.length : t.length - 1;
	for (let n = 0; n < i; n++) r = Math.min(r, za(e, t[n], t[(n + 1) % t.length]));
	return r;
}
function Va(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let a = t[r], o = t[i];
		a[1] > e[1] != o[1] > e[1] && e[0] < (o[0] - a[0]) * (e[1] - a[1]) / (o[1] - a[1]) + a[0] && (n = !n);
	}
	return n;
}
// src/geometry/decompose.ts
var Ha = .012;
function Ua(e) {
	if (e.length < 3) return !1;
	let t = Math.abs(Ia(e)), n = 0;
	for (let t = 0; t < e.length; t++) {
		let r = Fa(e[t], e[(t + 1) % e.length]);
		if (r < .003) return !1;
		n = Math.max(n, r);
	}
	return 2 * t / n >= Ha;
}
// src/scene/edit.ts
function Wa(e, t) {
	let n = t[0] - e.x, r = t[1] - e.y, i = Math.cos(-e.angle), a = Math.sin(-e.angle);
	return [n * i - r * a, n * a + r * i];
}
function Ga(e, t) {
	let n = Math.cos(e.angle), r = Math.sin(e.angle);
	return [e.x + t[0] * n - t[1] * r, e.y + t[0] * r + t[1] * n];
}
function Ka(e, t, n) {
	switch (e.type) {
		case "circle": return Math.hypot(t[0] - (e.c?.[0] ?? 0), t[1] - (e.c?.[1] ?? 0)) <= e.r + n;
		case "box": {
			let r = Wa({
				x: e.c?.[0] ?? 0,
				y: e.c?.[1] ?? 0,
				angle: e.angle ?? 0
			}, t);
			return Math.abs(r[0]) <= e.hw + n && Math.abs(r[1]) <= e.hh + n;
		}
		case "polygon": return Va(t, e.points) || Ba(t, e.points, !0) <= n;
		case "polyline": return Ba(t, e.points) <= e.thickness / 2 + n;
	}
}
function qa(e, t, n, r = 0) {
	let i = Wa(t, n);
	return e.shapes.some((e) => Ka(e, i, r));
}
function Ja(e) {
	switch (e.type) {
		case "circle": return {
			pts: [[e.c?.[0] ?? 0, e.c?.[1] ?? 0]],
			pad: e.r
		};
		case "box": {
			let t = {
				x: e.c?.[0] ?? 0,
				y: e.c?.[1] ?? 0,
				angle: e.angle ?? 0
			};
			return {
				pts: [
					[-e.hw, -e.hh],
					[e.hw, -e.hh],
					[e.hw, e.hh],
					[-e.hw, e.hh]
				].map((e) => Ga(t, e)),
				pad: 0
			};
		}
		case "polygon": return {
			pts: e.points,
			pad: 0
		};
		case "polyline": return {
			pts: e.points,
			pad: e.thickness / 2
		};
	}
}
function Ya(e, t = {
	x: 0,
	y: 0,
	angle: 0
}) {
	let n = {
		minX: 1e400,
		minY: 1e400,
		maxX: -1e400,
		maxY: -1e400
	};
	for (let r of e.shapes) {
		let { pts: e, pad: i } = Ja(r);
		for (let r of e) {
			let [e, a] = Ga(t, r);
			n.minX = Math.min(n.minX, e - i), n.minY = Math.min(n.minY, a - i), n.maxX = Math.max(n.maxX, e + i), n.maxY = Math.max(n.maxY, a + i);
		}
	}
	return n;
}
// src/materials/registry.ts
var Xa = /* @__PURE__ */ new Map();
function Za(e) {
	Xa.set(e.id, e);
}
function Qa(e) {
	return Xa.get(e) ?? Xa.get("wood");
}
function $a() {
	return [...Xa.values()].filter((e) => !e.scenery);
}
Za({
	id: "wood",
	label: "Wood",
	density: .6,
	friction: .5,
	restitution: .2,
	fill: "#d9a86c",
	ink: "#7a4f24",
	ignites: 170,
	burns: .012
}), Za({
	id: "steel",
	label: "Steel",
	density: 7.8,
	friction: .4,
	restitution: .5,
	fill: "#a9b4bf",
	ink: "#47525d"
}), Za({
	id: "stone",
	label: "Stone",
	density: 2.6,
	friction: .8,
	restitution: .05,
	fill: "#b7b0a3",
	ink: "#5d574c"
}), Za({
	id: "rubber",
	label: "Rubber",
	density: 1.1,
	friction: .9,
	restitution: .8,
	fill: "#e2776b",
	ink: "#8c2f27",
	ignites: 190,
	burns: .008
}), Za({
	id: "foam",
	label: "Foam",
	density: .1,
	friction: .6,
	restitution: .3,
	fill: "#f3e08a",
	ink: "#9a8424",
	ignites: 130,
	burns: .04
}), Za({
	id: "ice",
	label: "Ice",
	density: .9,
	friction: .02,
	restitution: .05,
	fill: "#bfe3f2",
	ink: "#3f7f9c"
}), Za({
	id: "cardboard",
	label: "Cardboard",
	density: .2,
	friction: .5,
	restitution: .1,
	fill: "#c8a877",
	ink: "#7d5f35",
	strength: 7,
	ignites: 140,
	burns: .03
}), Za({
	id: "glass",
	label: "Glass",
	density: 2.5,
	friction: .2,
	restitution: .1,
	fill: "#cfeaf0",
	ink: "#4f8794",
	strength: 4
}), Za({
	id: "earth",
	label: "Earth",
	density: 2,
	friction: .7,
	restitution: .05,
	fill: "#b5c184",
	ink: "#566a35",
	scenery: !0
});
var eo = [
	"trampoline",
	"conveyor",
	"oneway",
	"launcher",
	"trapdoor",
	"switch",
	"sensor",
	"timer",
	"hazard",
	"fan",
	"thruster",
	"magnet",
	"water",
	"gear",
	"planet",
	"heater",
	"liquid",
	"tap",
	"fire",
	"smoke",
	"fog",
	"electromagnet"
], to = [
	"revolute",
	"weld",
	"spring",
	"rope",
	"pulley",
	"slider"
], no = [
	"on",
	"off",
	"toggle",
	"reverse"
];
function ro() {
	return {
		schema: 1,
		world: {
			gravity: [0, -9.8],
			bounds: {
				minX: -40,
				minY: -20,
				maxX: 40,
				maxY: 40
			},
			theme: "sketchbook"
		},
		bodies: [],
		joints: [],
		parts: [],
		goals: [],
		rules: {}
	};
}
var $ = class extends Error {}, io = (e) => typeof e == "number" && Number.isFinite(e), ao = (e) => Array.isArray(e) && e.length === 2 && io(e[0]) && io(e[1]);
function oo(e, t) {
	switch (e.type) {
		case "circle":
			if (!io(e.r) || e.r <= 0) throw new $(`${t}: circle needs a positive radius`);
			return;
		case "box":
			if (!io(e.hw) || !io(e.hh) || e.hw <= 0 || e.hh <= 0) throw new $(`${t}: box needs positive half-sizes`);
			return;
		case "polygon":
			if (!Array.isArray(e.points) || e.points.length < 3 || !e.points.every(ao)) throw new $(`${t}: polygon needs at least 3 points`);
			return;
		case "polyline":
			if (!Array.isArray(e.points) || e.points.length < 2 || !e.points.every(ao)) throw new $(`${t}: polyline needs at least 2 points`);
			if (!io(e.thickness) || e.thickness <= 0) throw new $(`${t}: polyline needs a positive thickness`);
			return;
		default: throw new $(`${t}: unknown shape type`);
	}
}
function so(e) {
	if (e.schema !== 1) throw new $(`unsupported schema ${String(e.schema)}`);
	if (!e.world || !ao(e.world.gravity)) throw new $("world.gravity missing");
	if (e.world.wind !== void 0 && !(io(e.world.wind) && Math.abs(e.world.wind) <= 5)) throw new $("bad wind");
	if (e.world.temperature !== void 0 && !(io(e.world.temperature) && e.world.temperature >= -60 && e.world.temperature <= 250)) throw new $("bad temperature");
	if (!Array.isArray(e.bodies) || !Array.isArray(e.joints)) throw new $("bodies/joints missing");
	let t = /* @__PURE__ */ new Set();
	for (let n of e.bodies) {
		if (typeof n.id != "string" || n.id === "") throw new $("body without id");
		if (t.has(n.id)) throw new $(`duplicate body id ${n.id}`);
		if (t.add(n.id), ![
			"dynamic",
			"fixed",
			"decor"
		].includes(n.kind)) throw new $(`${n.id}: bad kind`);
		if (!n.pose || !io(n.pose.x) || !io(n.pose.y) || !io(n.pose.angle)) throw new $(`${n.id}: bad pose`);
		if (!Array.isArray(n.shapes) || n.shapes.length === 0) throw new $(`${n.id}: no shapes`);
		if (n.shapes.forEach((e, t) => oo(e, `${n.id}.shapes[${t}]`)), n.look !== void 0 && typeof n.look != "string") throw new $(`${n.id}: bad look`);
		if (n.props?.cold !== void 0 && typeof n.props.cold != "boolean") throw new $(`${n.id}: bad cold`);
		if (n.props?.role !== void 0 && !eo.includes(n.props.role)) throw new $(`${n.id}: unknown role`);
		for (let e of ["signal", "dir"]) {
			let t = n.props?.[e];
			if (t !== void 0 && !(Number.isInteger(t) && t >= 0 && t < 4)) throw new $(`${n.id}: bad ${e}`);
		}
		for (let e of [
			"strength",
			"drag",
			"seconds",
			"kick"
		]) {
			let t = n.props?.[e];
			if (t !== void 0 && !(io(t) && t >= 0)) throw new $(`${n.id}: bad ${e}`);
		}
	}
	let n = /* @__PURE__ */ new Set();
	for (let r of e.joints) {
		if (n.has(r.id)) throw new $(`duplicate joint id ${r.id}`);
		if (n.add(r.id), !t.has(r.a)) throw new $(`${r.id}: unknown body ${r.a}`);
		if (r.b !== null && !t.has(r.b)) throw new $(`${r.id}: unknown body ${String(r.b)}`);
		if (!ao(r.anchor)) throw new $(`${r.id}: bad anchor`);
		if (!to.includes(r.type)) throw new $(`${r.id}: unknown joint type`);
		if (r.type !== "revolute" && r.type !== "weld" && !ao(r.anchorB)) throw new $(`${r.id}: needs two ends`);
		if (r.type === "pulley" && (r.b === null || !ao(r.params?.wheel))) throw new $(`${r.id}: a pulley needs two things and a wheel`);
		if (r.type === "slider" && Math.hypot(r.anchorB[0] - r.anchor[0], r.anchorB[1] - r.anchor[1]) < .05) throw new $(`${r.id}: track too short`);
		if (r.a === r.b) throw new $(`${r.id}: joins a body to itself`);
		let e = r.params?.waitFor;
		if (e !== void 0 && !(Number.isInteger(e) && e >= 0 && e < 4)) throw new $(`${r.id}: bad signal`);
	}
	if (e.automation !== void 0) {
		if (!Array.isArray(e.automation) || e.automation.length > 8) throw new $("bad automation");
		let t = (e) => Number.isInteger(e) && e >= 0 && e < 4, n = (e) => !!e && typeof e == "object" && ("on" in e ? t(e.on) : "off" in e ? t(e.off) : t(e.count) && Number.isInteger(e.times) && e.times >= 1 && e.times <= 99), r = /* @__PURE__ */ new Set();
		for (let i of e.automation) {
			if (!i || typeof i.id != "string" || r.has(i.id)) throw new $("rule without its own id");
			if (r.add(i.id), !n(i.when) || i.join !== void 0 && (!["and", "or"].includes(i.join) || !n(i.also))) throw new $(`rule ${i.id}: bad condition`);
			if (!(io(i.wait) && i.wait >= 0 && i.wait <= 60) || !no.includes(i.then) || !t(i.signal)) throw new $(`rule ${i.id}: bad action`);
		}
	}
	if (!Array.isArray(e.goals)) throw new $("goals missing");
	for (let n of e.goals) {
		if (n.type === "events") {
			if (!(Number.isInteger(n.count) && n.count > 0)) throw new $(`goal ${String(n.id)}: bad count`);
			continue;
		}
		if (n.type !== "reach" && n.type !== "stay") throw new $(`goal ${String(n.id)}: unknown type`);
		if (n.body !== "@mine" && !t.has(n.body)) throw new $(`goal ${n.id}: unknown body ${n.body}`);
		if (n.gentle !== void 0 && !(io(n.gentle) && n.gentle > 0)) throw new $(`goal ${n.id}: bad gentle limit`);
		let e = n.zone;
		if (!(e?.shape === "circle" ? [
			e.x,
			e.y,
			e.r
		] : e?.shape === "box" ? [
			e.minX,
			e.minY,
			e.maxX,
			e.maxY
		] : [NaN]).every(io)) throw new $(`goal ${n.id}: bad zone`);
	}
	return e;
}
// src/physics/outline.ts
var co = .35, lo = .6, uo = .01, fo = (e) => Math.atan2(Math.sin(e), Math.cos(e));
function po(e, t) {
	let n = e.filter((t, n) => n === 0 || Math.hypot(t[0] - e[n - 1][0], t[1] - e[n - 1][1]) > 1e-4);
	if (n.length < 2) return [];
	let r = [];
	for (let e = 0; e + 1 < n.length; e++) r.push(Math.atan2(n[e + 1][1] - n[e][1], n[e + 1][0] - n[e][0]));
	let i = n.length - 1, a = (e) => {
		let a = [];
		for (let o = 0; o <= i; o++) {
			let [s, c] = n[o], l = r[Math.max(0, o - 1)], u = fo(r[Math.min(i - 1, o)] - l);
			if (e * u < 0 && Math.abs(u) > lo) {
				let n = Math.ceil(Math.abs(u) / co);
				for (let r = 0; r <= n; r++) {
					let i = l + u * r / n + e * Math.PI / 2;
					a.push([s + t * Math.cos(i), c + t * Math.sin(i)]);
				}
			} else {
				let n = l + u / 2 + e * Math.PI / 2, r = t / Math.max(.5, Math.cos(u / 2));
				a.push([s + r * Math.cos(n), c + r * Math.sin(n)]);
			}
		}
		return a;
	}, o = (e, r) => {
		let [i, a] = n[e], o = [];
		for (let e = 1; e < 6; e++) {
			let n = r - Math.PI * e / 6;
			o.push([i + t * Math.cos(n), a + t * Math.sin(n)]);
		}
		return o;
	}, s = [
		...a(1),
		...o(i, r[i - 1] + Math.PI / 2),
		...a(-1).reverse(),
		...o(0, r[0] - Math.PI / 2)
	], c = [];
	for (let e of s) {
		let t = c[c.length - 1];
		(!t || Math.hypot(e[0] - t[0], e[1] - t[1]) > uo) && c.push(e);
	}
	for (; c.length > 3 && Math.hypot(c[0][0] - c[c.length - 1][0], c[0][1] - c[c.length - 1][1]) <= uo;) c.pop();
	return c.length >= 3 ? c : [];
}
// src/physics/fluid.ts
var mo = .12, ho = mo * mo * .866, go = .05, _o = 900, vo = .3, yo = 3, bo = 2.97, xo = 220, So = 420, Co = .5, wo = 14, To = .02, Eo = .7, Do = 4, Oo = .985, ko = .96, Ao = .35, jo = .6, Mo = 4096, No = 48, Po = class {
	count = 0;
	x = /* @__PURE__ */ new Float32Array(900);
	y = /* @__PURE__ */ new Float32Array(900);
	vx = /* @__PURE__ */ new Float32Array(900);
	vy = /* @__PURE__ */ new Float32Array(900);
	life = /* @__PURE__ */ new Float32Array(900);
	timed = 0;
	px = /* @__PURE__ */ new Float32Array(900);
	py = /* @__PURE__ */ new Float32Array(900);
	head = new Int32Array(Mo).fill(-1);
	used = /* @__PURE__ */ new Int32Array(900);
	usedCount = 0;
	next = /* @__PURE__ */ new Int32Array(900);
	nearIndex = new Int32Array(No);
	nearQ = new Float32Array(No);
	box = new _();
	pushes = /* @__PURE__ */ new Map();
	touched = /* @__PURE__ */ new Map();
	mass = ho;
	add(e, t, n = 0, r = 0, i = 0) {
		if (this.count >= 900) return !1;
		let a = this.count++;
		return this.life[a] = i, i > 0 && this.timed++, this.x[a] = e, this.y[a] = t, this.vx[a] = n, this.vy[a] = r, !0;
	}
	makeRoom(e) {
		for (; 900 - this.count < e && this.drain(););
	}
	drain() {
		let e = -1;
		for (let t = 0; t < this.count; t++) this.life[t] > 0 && (e < 0 || this.life[t] < this.life[e]) && (e = t);
		return e < 0 ? !1 : (this.remove(e), !0);
	}
	dry(e) {
		for (let t = this.count - 1; t >= 0; t--) this.life[t] <= 0 || (this.life[t] = this.life[t] - e, this.life[t] <= 0 && (this.life[t] = 1e-6, this.remove(t)));
	}
	get passing() {
		return this.timed;
	}
	remove(e) {
		this.life[e] > 0 && this.timed--;
		let t = --this.count;
		this.life[e] = this.life[t], this.life[t] = 0, this.x[e] = this.x[t], this.y[e] = this.y[t], this.vx[e] = this.vx[t], this.vy[e] = this.vy[t];
	}
	removeWhere(e) {
		let t = 0;
		for (let n = this.count - 1; n >= 0; n--) e(this.x[n], this.y[n]) && (this.remove(n), t++);
		return t;
	}
	speedOf(e) {
		return Math.hypot(this.vx[e], this.vy[e]);
	}
	cell(e, t) {
		return (Math.floor(e / vo) * 73856093 ^ Math.floor(t / vo) * 19349663) & 4095;
	}
	sort() {
		let e = this.used;
		for (let t = 0; t < this.usedCount; t++) this.head[e[t]] = -1;
		let t = 0;
		for (let n = 0; n < this.count; n++) {
			let r = this.cell(this.x[n], this.y[n]);
			this.head[r] < 0 && (e[t++] = r), this.next[n] = this.head[r], this.head[r] = n;
		}
		this.usedCount = t;
	}
	near(e, t, n) {
		let r = 0, i = Math.floor(e / vo), a = Math.floor(t / vo), o = Math.ceil(n / vo);
		for (let s = i - o; s <= i + o; s++) for (let i = a - o; i <= a + o; i++) for (let a = this.head[(s * 73856093 ^ i * 19349663) & 4095]; a >= 0; a = this.next[a]) Math.hypot(this.x[a] - e, this.y[a] - t) <= n && r++;
		return r;
	}
	levelIn(e, t, n, r, i) {
		let a = [];
		for (let i = 0; i < this.count; i++) {
			let o = this.x[i], s = this.y[i];
			o >= e && o <= t && s >= n && s <= r && a.push(s);
		}
		return a.length < i ? null : (a.sort((e, t) => e - t), a[Math.min(a.length - 1, Math.floor(a.length * .9))] + mo / 2);
	}
	neighbours(e) {
		let t = this.x[e], n = this.y[e], r = Math.floor(t / vo), i = Math.floor(n / vo), a = 0;
		for (let o = r - 1; o <= r + 1; o++) for (let r = i - 1; r <= i + 1; r++) for (let i = this.head[(o * 73856093 ^ r * 19349663) & 4095]; i >= 0; i = this.next[i]) {
			if (i === e) continue;
			let r = this.x[i] - t, o = this.y[i] - n, s = r * r + o * o;
			s >= vo * vo || a >= No || (this.nearIndex[a] = i, this.nearQ[a] = Math.sqrt(s) / vo, a++);
		}
		return a;
	}
	step(e, t, n, r, i, a) {
		if (this.touched.clear(), this.timed > 0 && this.dry(e), this.count === 0) return;
		let o = e / yo;
		for (let e = 0; e < yo; e++) {
			this.sort();
			for (let e = 0; e < this.count; e++) {
				let t = n, a = r;
				for (let n of i) {
					let r = n.x - this.x[e], i = n.y - this.y[e], o = Math.hypot(r, i);
					if (o >= n.reach || o < 1e-6) continue;
					let s = n.mu / Math.max(o, n.near) ** 2 / o;
					t += r * s, a += i * s;
				}
				this.vx[e] += t * o, this.vy[e] += a * o;
				let s = this.neighbours(e);
				for (let t = 0; t < s; t++) {
					let n = this.nearIndex[t];
					if (n < e) continue;
					let r = (1 - this.nearQ[t]) * Co * o * .5, i = (this.vx[e] - this.vx[n]) * r, a = (this.vy[e] - this.vy[n]) * r;
					this.vx[e] -= i, this.vy[e] -= a, this.vx[n] += i, this.vy[n] += a;
				}
			}
			for (let e = 0; e < this.count; e++) this.px[e] = this.x[e], this.py[e] = this.y[e], this.x[e] += this.vx[e] * o, this.y[e] += this.vy[e] * o;
			this.sort();
			let e = o * o;
			for (let t = 0; t < this.count; t++) {
				let n = this.neighbours(t), r = 0, i = 0;
				for (let e = 0; e < n; e++) {
					let t = 1 - this.nearQ[e];
					r += t * t, i += t * t * t;
				}
				let a = xo * (r - bo) * (r < bo ? Eo : 1), o = So * i, s = 0, c = 0;
				for (let r = 0; r < n; r++) {
					let n = this.nearIndex[r], i = this.nearQ[r], l = 1 - i, u = i * vo;
					if (u < 1e-6) continue;
					let d = e * (a * l + o * l * l) / 2 / u, f = (this.x[n] - this.x[t]) * d, p = (this.y[n] - this.y[t]) * d;
					this.x[n] += f, this.y[n] += p, s -= f, c -= p;
				}
				this.x[t] += s, this.y[t] += c;
			}
			this.collide(t, o, a);
			for (let e = 0; e < this.count; e++) {
				let t = (this.x[e] - this.px[e]) / o, n = (this.y[e] - this.py[e]) / o, r = Math.hypot(t, n);
				r > wo && (t *= wo / r, n *= wo / r), this.vx[e] = t, this.vy[e] = n;
			}
		}
		this.sort();
	}
	collide(e, t, n) {
		this.pushes.clear();
		let r = [], i = (e) => (r.push(e), !0), a = {
			d: 0,
			nx: 0,
			ny: 0
		};
		for (let o = 0; o < this.count; o++) {
			let s = this.x[o], c = this.y[o];
			this.box.lowerBound.x = s - go, this.box.lowerBound.y = c - go, this.box.upperBound.x = s + go, this.box.upperBound.y = c + go, r.length = 0, e.queryAABB(this.box, i);
			for (let e of r) {
				if (!n(e)) continue;
				let r = e.getBody(), i = r.getTransform(), s = i.q.c, c = i.q.s, l = this.x[o] - i.p.x, u = this.y[o] - i.p.y;
				if (!Fo(e, s * l + c * u, -c * l + s * u, a) || a.d >= .05) continue;
				let d = s * a.nx - c * a.ny, f = c * a.nx + s * a.ny, p = go - a.d, m = r.isDynamic() || r.isKinematic(), h = 0, g = 0;
				if (m) {
					let e = r.getLinearVelocity(), t = r.getAngularVelocity(), n = r.getWorldCenter();
					h = e.x - t * (this.y[o] - n.y), g = e.y + t * (this.x[o] - n.x);
				}
				let _ = -(((this.x[o] - this.px[o]) / t - h) * d + ((this.y[o] - this.py[o]) / t - g) * f);
				this.x[o] += d * p, this.y[o] += f * p;
				let v = this.x[o] - this.px[o] - h * t, y = this.y[o] - this.py[o] - g * t, b = v * -f + y * d;
				if (this.x[o] -= -f * b * To, this.y[o] -= d * b * To, this.touched.set(r, (this.touched.get(r) ?? 0) + 1), !r.isDynamic() || _ <= jo) continue;
				let x = Math.min(_ - jo, Do) * this.mass, S = this.pushes.get(r);
				S || this.pushes.set(r, S = {
					x: 0,
					y: 0,
					turn: 0,
					hits: 0
				});
				let C = r.getWorldCenter();
				S.x -= d * x, S.y -= f * x, S.turn += (this.x[o] - C.x) * -f * x - (this.y[o] - C.y) * -d * x, S.hits++;
			}
		}
		for (let [e, t] of this.pushes) {
			let n = e.getLinearVelocity(), r = e.getMass(), i = e.getInertia();
			if (r <= 0) continue;
			e.setAwake(!0);
			let a = t.hits >= 3, o = t.x / r, s = t.y / r, c = Math.hypot(o, s);
			c > Ao && (o *= Ao / c, s *= Ao / c), e.setLinearVelocity({
				x: (n.x + o) * (a ? Oo : 1),
				y: (n.y + s) * (a ? Oo : 1)
			}), i > 0 && e.setAngularVelocity((e.getAngularVelocity() + t.turn / i) * (a ? ko : 1));
		}
	}
};
function Fo(e, t, n, r) {
	let i = e.getShape(), a = i.getType();
	if (a === "circle") {
		let e = i, a = t - e.m_p.x, o = n - e.m_p.y, s = Math.hypot(a, o);
		return r.d = s - e.m_radius, r.nx = s > 1e-9 ? a / s : 0, r.ny = s > 1e-9 ? o / s : 1, !0;
	}
	if (a === "polygon") {
		let e = i, a = -1e400, o = 0;
		for (let r = 0; r < e.m_count; r++) {
			let i = e.m_normals[r], s = e.m_vertices[r], c = i.x * (t - s.x) + i.y * (n - s.y);
			c > a && (a = c, o = r);
		}
		return r.d = a, r.nx = e.m_normals[o].x, r.ny = e.m_normals[o].y, !0;
	}
	if (a === "chain") {
		let e = i, a = e.m_vertices, o = e.m_count, s = !1, c = 1e400, l = 0, u = 0;
		for (let e = 0; e + 1 < o; e++) {
			let r = a[e], i = a[e + 1];
			r.y > n != i.y > n && t < (i.x - r.x) * (n - r.y) / (i.y - r.y) + r.x && (s = !s);
			let o = i.x - r.x, d = i.y - r.y, f = o * o + d * d, p = f > 0 ? Math.max(0, Math.min(1, ((t - r.x) * o + (n - r.y) * d) / f)) : 0, m = r.x + o * p, h = r.y + d * p, g = (t - m) * (t - m) + (n - h) * (n - h);
			g < c && (c = g, l = m, u = h);
		}
		let d = Math.sqrt(c);
		return d < 1e-9 ? (r.d = 0, r.nx = 0, r.ny = 1, !0) : (r.d = s ? -d : d, r.nx = (t - l) / d * (s ? -1 : 1), r.ny = (n - u) / d * (s ? -1 : 1), !0);
	}
	return !1;
}
// src/physics/melt.ts
var Io = .006, Lo = .05, Ro = (e) => Math.max(0, e - 32) / 34, zo = (e) => e >= 4 ? 0 : 150 * (1 - e / 4) ** 2, Bo = .03, Vo = (e) => e.material === "ice" && !e.locked && !e.props?.role && !e.props?.cold && e.kind !== "decor";
function Ho(e, t) {
	if (t <= 0) return {
		shapes: e.shapes,
		...e.stroke ? { stroke: e.stroke } : {}
	};
	let n = Ya(e), r = [(n.minX + n.maxX) / 2, (n.minY + n.maxY) / 2], i = Math.min(n.maxX - n.minX, n.maxY - n.minY), a = 1 - 2 * t / Math.max(i, 1e-6), o = (e) => [r[0] + (e[0] - r[0]) * a, r[1] + (e[1] - r[1]) * a], s = [];
	for (let n of e.shapes) if (n.type === "circle") {
		if (n.r - t < Bo) return null;
		s.push({
			...n,
			r: n.r - t
		});
	} else if (n.type === "box") {
		if (n.hw - t < Bo / 2 || n.hh - t < Bo / 2) return null;
		s.push({
			...n,
			hw: n.hw - t,
			hh: n.hh - t
		});
	} else if (n.type === "polyline") {
		if (n.thickness - 2 * t < Bo) return null;
		s.push({
			...n,
			thickness: n.thickness - 2 * t
		});
	} else {
		if (a * i < Bo) return null;
		s.push({
			...n,
			points: n.points.map(o)
		});
	}
	let c = e.stroke;
	return c ? {
		shapes: s,
		stroke: c.closed ? {
			...c,
			points: c.points.map(o)
		} : {
			...c,
			width: Math.max(Bo, c.width - 2 * t)
		}
	} : { shapes: s };
}
var Uo = 1.6, Wo = (e) => e >= 1.6 ? 0 : 150 * (1 - e / Uo) ** 2, Go = (e, t) => t !== void 0 && !e.locked && !e.props?.role && e.kind !== "decor", Ko = ([e, t], n) => [e * Math.cos(n) - t * Math.sin(n), e * Math.sin(n) + t * Math.cos(n)];
function qo(e) {
	switch (e.type) {
		case "box": {
			let t = e.c?.[0] ?? 0, n = e.c?.[1] ?? 0, r = e.angle ?? 0, i = e.hw > .08 ? [-.5, .5] : [0], a = e.hh > .08 ? [-.5, .5] : [0], o = [];
			for (let s of i) for (let c of a) {
				let [l, u] = Ko([s * e.hw, c * e.hh], r);
				o.push({
					type: "box",
					hw: i.length > 1 ? e.hw / 2 : e.hw,
					hh: a.length > 1 ? e.hh / 2 : e.hh,
					c: [t + l, n + u],
					...r ? { angle: r } : {}
				});
			}
			return o;
		}
		case "circle": {
			let t = e.c?.[0] ?? 0, n = e.c?.[1] ?? 0, r = [];
			for (let i = 0; i < 4; i++) {
				let a = [[t, n]];
				for (let r = 0; r <= 4; r++) {
					let o = (i + r / 4) / 4 * Math.PI * 2;
					a.push([t + Math.cos(o) * e.r, n + Math.sin(o) * e.r]);
				}
				Ua(a) && r.push({
					type: "polygon",
					points: a
				});
			}
			return r;
		}
		case "polygon": {
			let t = Ra(e.points), n = [];
			for (let r = 0; r < e.points.length; r++) {
				let i = [
					t,
					e.points[r],
					e.points[(r + 1) % e.points.length]
				];
				Ua(i) && n.push({
					type: "polygon",
					points: i
				});
			}
			return n.length > 1 ? n : [e];
		}
		case "polyline": {
			let t = e.points;
			if (t.length === 2) {
				let n = [(t[0][0] + t[1][0]) / 2, (t[0][1] + t[1][1]) / 2];
				return [{
					...e,
					points: [t[0], n]
				}, {
					...e,
					points: [n, t[1]]
				}];
			}
			let n = Math.min(3, t.length - 1), r = [];
			for (let i = 0; i < n; i++) {
				let a = Math.round(i * (t.length - 1) / n), o = Math.round((i + 1) * (t.length - 1) / n);
				o > a && r.push({
					...e,
					points: t.slice(a, o + 1)
				});
			}
			return r;
		}
	}
}
function Jo(e) {
	let t = e.shapes.length > 1 ? e.shapes.slice(0, 12) : qo(e.shapes[0]), n = e.shapes.length > 12 ? e.shapes.slice(12) : [];
	return t.map((r, i) => ({
		id: `${e.id}~${i}`,
		kind: "dynamic",
		material: e.material,
		...e.color ? { color: e.color } : {},
		shapes: i === t.length - 1 ? [r, ...n] : [r],
		pose: e.pose,
		props: {
			...e.props,
			strength: 0
		}
	}));
}
// src/physics/planck.ts
var Yo = 160, Xo = 8, Zo = 3, Qo = 1, $o = .1, es = .4 * (2 * Math.PI * 3) ** 2, ts = 20, ns = .1, rs = .02, is = .25, as = 48, os = .035, ss = .01, cs = .05, ls = 4, us = 2, ds = .92, fs = .4, ps = /* @__PURE__ */ new Set([
	"water",
	"fire",
	"smoke",
	"fog"
]), ms = 4, hs = .4, gs = 3, _s = 2.5, vs = 1.5, ys = .5, bs = .6, xs = 3, Ss = 1.5, Cs = 9.8 / Math.PI, ws = .15, Ts = {
	min: .8,
	max: 1.12
}, Es = .03;
function Ds(e, t) {
	let n = e, r = [
		[
			0,
			t.minX,
			1
		],
		[
			0,
			t.maxX,
			-1
		],
		[
			1,
			t.minY,
			1
		],
		[
			1,
			t.maxY,
			-1
		]
	];
	for (let [e, t, i] of r) {
		let r = [];
		for (let a = 0; a < n.length; a++) {
			let o = n[a], s = n[(a + 1) % n.length], c = (o[e] - t) * i, l = (s[e] - t) * i;
			if (c >= 0 && r.push(o), c >= 0 != l >= 0) {
				let e = c / (c - l);
				r.push([o[0] + (s[0] - o[0]) * e, o[1] + (s[1] - o[1]) * e]);
			}
		}
		if (n = r, n.length < 3) return {
			area: 0,
			cx: 0,
			cy: 0
		};
	}
	let i = 0, a = 0, o = 0;
	for (let e = 0; e < n.length; e++) {
		let t = n[e], r = n[(e + 1) % n.length], s = t[0] * r[1] - r[0] * t[1];
		i += s, a += (t[0] + r[0]) * s, o += (t[1] + r[1]) * s;
	}
	return Math.abs(i) < 1e-9 ? {
		area: 0,
		cx: 0,
		cy: 0
	} : {
		area: Math.abs(i) / 2,
		cx: a / (3 * i),
		cy: o / (3 * i)
	};
}
var Os = .5, ks = .06;
function As(e, t) {
	switch (e.type) {
		case "circle": return [new jr(new m(e.c?.[0] ?? 0, e.c?.[1] ?? 0), e.r)];
		case "box": return [new wi(e.hw, e.hh, new m(e.c?.[0] ?? 0, e.c?.[1] ?? 0), e.angle ?? 0)];
		case "polygon": return Ua(e.points) ? [new Er(e.points.map(([e, t]) => new m(e, t)))] : [];
		case "polyline": {
			if (t) {
				let t = po(e.points, e.thickness / 2);
				if (t.length >= 3) return [new _r(t.map(([e, t]) => new m(e, t)), !0)];
			}
			let n = [], r = e.thickness / 2;
			for (let t = 0; t < e.points.length; t++) {
				let [i, a] = e.points[t];
				n.push(new jr(new m(i, a), r));
				let o = e.points[t + 1];
				if (!o) continue;
				let s = o[0] - i, c = o[1] - a, l = Math.hypot(s, c);
				l < 1e-4 || n.push(new wi(l / 2, r, new m(i + s / 2, a + c / 2), Math.atan2(c, s)));
			}
			return n;
		}
	}
}
var js = class {
	world;
	bodies = /* @__PURE__ */ new Map();
	floor;
	impact = 0;
	ropes = /* @__PURE__ */ new Map();
	defs = /* @__PURE__ */ new Map();
	knocks = /* @__PURE__ */ new Map();
	weights = /* @__PURE__ */ new Map();
	breaks = [];
	fragments = 0;
	info = /* @__PURE__ */ new Map();
	events = [];
	on = Array.from({ length: 4 }, () => !1);
	time = 0;
	counts = Array.from({ length: 4 }, () => 0);
	flipped = Array.from({ length: 4 }, () => !1);
	held = [];
	timers = [];
	driven = [];
	pistons = [];
	rules = [];
	pending = [];
	touches = /* @__PURE__ */ new Map();
	gears = /* @__PURE__ */ new Set();
	ice = [];
	fluid = new Po();
	taps = [];
	damp = /* @__PURE__ */ new Map();
	soaked = /* @__PURE__ */ new Map();
	dunked = /* @__PURE__ */ new Set();
	seed = 12345;
	tinder = [];
	blazes = [];
	clouds = [];
	fires = [];
	marks = [];
	heaters = [];
	temperature;
	melted = [];
	toFire = [];
	watched = null;
	kept = !1;
	acting = [];
	felt = [];
	dt = 0;
	toLaunch = [];
	launched = /* @__PURE__ */ new Map();
	passing = /* @__PURE__ */ new WeakMap();
	wind;
	gravity;
	fans = [];
	thrusters = [];
	magnets = [];
	waters = [];
	planets = [];
	areas = /* @__PURE__ */ new Map();
	wet = /* @__PURE__ */ new Set();
	under = /* @__PURE__ */ new Map();
	round = /* @__PURE__ */ new Set();
	constructor(e) {
		this.gravity = new m(e.world.gravity[0], e.world.gravity[1]), this.wind = e.world.wind ?? 0, this.temperature = e.world.temperature ?? 66, this.world = new dr({ gravity: this.gravity }), this.world.on("begin-contact", (e) => {
			let t = e.getFixtureA().getFriction(), n = e.getFixtureB().getFriction();
			e.setFriction(Math.min(t, n) < ns ? Math.min(t, n) : Math.sqrt(t * n));
			let r = e.getWorldManifold(null)?.normal;
			if (r && !e.getFixtureA().getUserData() && !e.getFixtureB().getUserData()) {
				let t = e.getFixtureA().getBody().getLinearVelocity(), n = e.getFixtureB().getBody().getLinearVelocity();
				this.impact = Math.max(this.impact, Math.abs((t.x - n.x) * r.x + (t.y - n.y) * r.y));
			}
			this.touched(e, e.getFixtureA().getBody(), e.getFixtureB().getBody()), this.touched(e, e.getFixtureB().getBody(), e.getFixtureA().getBody());
		}), this.world.on("end-contact", (e) => {
			this.passing.delete(e), this.parted(e.getFixtureA().getBody(), e.getFixtureB().getBody()), this.parted(e.getFixtureB().getBody(), e.getFixtureA().getBody());
		}), this.world.on("pre-solve", (e) => {
			let t = e.getFixtureA(), n = e.getFixtureB(), r = t.getUserData(), i = n.getUserData();
			if (r && (r.a === n.getBody() || r.b === n.getBody()) && e.setEnabled(!1), i && (i.a === t.getBody() || i.b === t.getBody()) && e.setEnabled(!1), !(r || i)) {
				if (this.fluid.count && this.wetFloor(e), this.gears.has(t.getBody()) && this.gears.has(n.getBody())) return e.setEnabled(!1);
				this.special(e, t.getBody(), n.getBody(), 1), this.special(e, n.getBody(), t.getBody(), -1);
			}
		}), this.world.on("post-solve", (e, t) => {
			if (e.getFixtureA().getUserData() || e.getFixtureB().getUserData()) return;
			let n = 0;
			for (let e of t.normalImpulses) n += e;
			for (let t of [e.getFixtureA().getBody(), e.getFixtureB().getBody()]) n > (this.knocks.get(t) ?? 0) && this.knocks.set(t, n);
			let r = this.watched;
			if (r && this.dt > 0 && (e.getFixtureA().getBody() === r || e.getFixtureB().getBody() === r)) {
				let i = e.getFixtureA().getBody() === r, a = i ? -1 : 1, o = e.getWorldManifold(null), s = o?.normal;
				if (s && o) {
					let c = Math.max(1, e.getManifold().pointCount), l = {
						x: 0,
						y: 0
					};
					for (let e = 0; e < c; e++) l.x += (o.points[e]?.x ?? 0) / c, l.y += (o.points[e]?.y ?? 0) / c;
					let u = 0;
					for (let e of t.tangentImpulses) u += e;
					let d = this.info.get(i ? e.getFixtureB().getBody() : e.getFixtureA().getBody())?.id;
					this.note(r, "press", a * s.x * n / this.dt, a * s.y * n / this.dt, d, l), u && this.note(r, "friction", a * s.y * u / this.dt, a * -s.x * u / this.dt, d, l);
				}
			}
		});
		let t = this.world.createBody();
		this.floor = e.world.bounds.minY - 20;
		for (let t of e.bodies) this.add(t);
		let n = /* @__PURE__ */ new Map();
		for (let r of e.joints) {
			let e = this.bodies.get(r.a), i = r.b === null ? t : this.bodies.get(r.b);
			if (!e || !i) continue;
			let a = new m(r.anchor[0], r.anchor[1]);
			if (r.type === "slider" && r.anchorB) {
				let t = r.anchorB[0] - r.anchor[0], n = r.anchorB[1] - r.anchor[1], o = Math.hypot(t, n), s = r.params?.motor ? r.params.motorSpeed ?? 0 : 0, c = r.params?.motor && r.params.waitFor !== void 0, l = !!r.params?.motor && !!r.params.piston, u = this.world.createJoint(new Jr({
					enableLimit: !0,
					lowerTranslation: 0,
					upperTranslation: o,
					enableMotor: r.params?.motor ?? !1,
					motorSpeed: c ? 0 : s,
					maxMotorForce: 500,
					collideConnected: !0
				}, i, e, a, new m(t / o, n / o)));
				u && l ? this.pistons.push({
					joint: u,
					speed: Math.abs(s),
					dir: s < 0 ? -1 : 1,
					signal: c ? r.params.waitFor : null,
					length: o
				}) : u && c && this.driven.push({
					joint: u,
					signal: r.params.waitFor,
					speed: s
				});
			} else if (r.type === "pulley" && r.anchorB && r.params?.wheel && r.b !== null) {
				let t = new m(r.params.wheel[0], r.params.wheel[1]);
				this.world.createJoint(new ii({ collideConnected: !0 }, e, i, t, t.clone(), a, new m(r.anchorB[0], r.anchorB[1]), 1));
			} else if (r.type === "revolute") {
				let t = r.params?.motor && r.params.waitFor !== void 0, o = this.world.createJoint(new Hr({
					enableMotor: r.params?.motor ?? !1,
					motorSpeed: t ? 0 : r.params?.motorSpeed ?? 0,
					maxMotorTorque: r.params?.maxTorque ?? 0
				}, i, e, a));
				t && o && this.driven.push({
					joint: o,
					signal: r.params.waitFor,
					speed: r.params.motorSpeed ?? 0
				}), o && this.gears.has(e) && !n.has(e) && m.distance(a, e.getWorldCenter()) < .25 * this.gearRadius(e) && n.set(e, o);
			} else if (r.type === "weld") this.world.createJoint(new fi({}, i, e, a));
			else if (r.anchorB) {
				let t = new m(r.anchorB[0], r.anchorB[1]), n = Math.max(.05, m.distance(a, t));
				if (r.type === "spring") {
					let n = e.getMass(), o = i.getMass(), s = n > 0 && o > 0 ? n * o / (n + o) : Math.max(n, o, .001), c = es * ((r.params?.stiffness ?? 3) / 3) ** 2;
					this.world.createJoint(new Fr({
						frequencyHz: Math.min(ts, Math.sqrt(c / s) / (2 * Math.PI)),
						dampingRatio: r.params?.damping ?? .3,
						collideConnected: !0
					}, e, i, a, t));
				} else this.world.createJoint(new ci({
					maxLength: n,
					collideConnected: !0,
					bodyA: e,
					bodyB: i,
					localAnchorA: e.getLocalPoint(a),
					localAnchorB: i.getLocalPoint(t)
				})), this.addLinks(r.id, e, i, a, t, n);
			}
		}
		let r = [...n.keys()];
		for (let e = 0; e < r.length; e++) for (let t = e + 1; t < r.length; t++) {
			let i = r[e], a = r[t], o = this.gearRadius(i), s = this.gearRadius(a), c = m.distance(i.getWorldCenter(), a.getWorldCenter()) / (o + s);
			c < Ts.min || c > Ts.max || this.world.createJoint(new Xr({}, i, a, n.get(i), n.get(a), s / o));
		}
		this.rules = (e.automation ?? []).map((e) => ({
			def: e,
			was: !1
		}));
	}
	gearRadius(e) {
		let t = this.info.get(e)?.shapes[0];
		return t?.type === "circle" ? t.r : .3;
	}
	addLinks(e, t, n, r, i, a) {
		let o = Math.min(as, Math.round(a / is));
		if (o < 2) return;
		let s = {
			a: t,
			b: n,
			links: []
		}, c = a / o, l = Math.atan2(i.y - r.y, i.x - r.x), u = (e) => new m(r.x + (i.x - r.x) * e, r.y + (i.y - r.y) * e), d = t;
		for (let e = 0; e < o; e++) {
			let t = this.world.createBody({
				type: "dynamic",
				position: u((e + .5) / o),
				angle: l,
				linearDamping: .02,
				angularDamping: .1
			});
			t.createFixture({
				shape: new wi(c / 2, os),
				density: ss / (os * 2),
				friction: cs,
				restitution: 0,
				filterCategoryBits: us,
				filterMaskBits: ls,
				userData: s
			}), this.world.createJoint(new Hr({}, d, t, u(e / o))), s.links.push(t), d = t;
		}
		this.world.createJoint(new Hr({}, d, n, i)), this.ropes.set(e, s);
	}
	arrow(e, t) {
		let n = e.getAngle() + (t.props?.dir ?? 0) * Math.PI / 2;
		return new m(Math.cos(n), Math.sin(n));
	}
	touched(e, t, n) {
		let r = this.info.get(t), i = r?.props?.role, a = this.info.get(n);
		if (r && i && a && n.isDynamic()) {
			if (i === "switch" || i === "sensor") {
				let e = `${r.id}|${a.id}`, t = this.touches.get(e) ?? 0;
				this.touches.set(e, t + 1), t === 0 && this.toFire.push({
					signal: r.props?.signal ?? 0,
					kind: i,
					id: r.id,
					other: a.id
				});
			} else if (i === "launcher") this.toLaunch.push({
				launcher: t,
				other: n
			});
			else if (i === "hazard") this.events.push({
				kind: "hazard",
				body: r.id,
				other: a.id
			});
			else if (i === "conveyor") this.events.push({
				kind: "conveyor",
				body: r.id,
				other: a.id
			});
			else if (i === "trampoline") {
				let i = e.getWorldManifold(null)?.normal, o = m.sub(n.getLinearVelocity(), t.getLinearVelocity());
				i && Math.abs(o.x * i.x + o.y * i.y) > 1.5 && this.events.push({
					kind: "bounce",
					body: r.id,
					other: a.id
				});
			}
		}
	}
	parted(e, t) {
		let n = this.info.get(e)?.props?.role;
		if (n !== "switch" && n !== "sensor") return;
		let r = `${this.info.get(e).id}|${this.info.get(t)?.id}`, i = this.touches.get(r) ?? 0;
		i <= 1 ? this.touches.delete(r) : this.touches.set(r, i - 1);
	}
	special(e, t, n, r) {
		let i = this.info.get(t), a = i?.props?.role;
		if (i && a) {
			if (a === "conveyor") {
				let n = e.getWorldManifold(null)?.normal;
				if (!n) return;
				let a = this.arrow(t, i);
				e.setTangentSpeed(r * 3 * (a.x * n.y - a.y * n.x));
			}
			if (a === "oneway") {
				let r = this.passing.get(e);
				if (r === void 0) {
					let a = this.arrow(t, i), o = m.sub(n.getLinearVelocity(), t.getLinearVelocity());
					r = o.x * a.x + o.y * a.y > .1, this.passing.set(e, r);
					let s = this.info.get(n);
					r && s && this.events.push({
						kind: "gate",
						body: i.id,
						other: s.id
					});
				}
				r && e.setEnabled(!1);
			}
		}
	}
	fire(e, t, n, r) {
		this.counts[e]++, this.on[e] || (this.events.push({
			kind: t,
			body: n,
			...r ? { other: r } : {}
		}), this.setSignal(e, !0));
	}
	setSignal(e, t) {
		if (this.on[e] === t) return !1;
		if (this.on[e] = t, t) {
			for (let t of this.held) t.signal === e && (t.body.setDynamic(), this.events.push({
				kind: "trapdoor",
				body: t.id
			}));
			this.held = this.held.filter((t) => t.signal !== e);
		}
		this.drive(e);
		for (let e of this.bodies.values()) e.setAwake(!0);
		return !0;
	}
	drive(e) {
		for (let t of this.driven) t.signal === e && (t.joint.setMotorSpeed(this.on[e] ? t.speed * (this.flipped[e] ? -1 : 1) : 0), t.joint.getBodyA().setAwake(!0), t.joint.getBodyB().setAwake(!0));
	}
	holds(e) {
		return "on" in e ? this.on[e.on] : "off" in e ? !this.on[e.off] : this.counts[e.count] >= e.times;
	}
	runRules() {
		for (let e of this.rules) {
			let t = this.holds(e.def.when), n = e.def.join && e.def.also ? e.def.join === "and" ? t && this.holds(e.def.also) : t || this.holds(e.def.also) : t;
			n && !e.was && this.pending.push({
				at: this.time + e.def.wait,
				def: e.def
			}), e.was = n;
		}
		if (this.pending.length === 0) return;
		let e = this.pending.filter((e) => this.time >= e.at - 1e-9);
		this.pending = this.pending.filter((e) => this.time < e.at - 1e-9);
		for (let { def: t } of e) {
			let e = t.signal, n;
			if (t.then === "reverse") {
				this.flipped[e] = !this.flipped[e], this.drive(e);
				let t = this.driven.some((t) => t.signal === e);
				for (let n of this.pistons) n.signal === e && (n.dir = -n.dir, t = !0);
				n = t;
			} else n = this.setSignal(e, t.then === "toggle" ? !this.on[e] : t.then === "on");
			n && this.events.push({
				kind: "rule",
				body: t.id
			});
		}
	}
	runPistons() {
		for (let e of this.pistons) {
			let t = e.joint.getJointTranslation();
			t >= e.length - Es ? e.dir = -1 : t <= Es && (e.dir = 1);
			let n = e.signal === null || this.on[e.signal];
			e.joint.setMotorSpeed(n ? e.dir * e.speed : 0), n && (e.joint.getBodyA().setAwake(!0), e.joint.getBodyB().setAwake(!0));
		}
	}
	afterStep(e) {
		this.time += e;
		for (let e of this.toFire) this.fire(e.signal, e.kind, e.id, e.other);
		this.toFire = [];
		for (let e of this.timers) this.time >= e.at - 1e-9 && this.fire(e.signal, "timer", e.id);
		this.timers = this.timers.filter((e) => this.time < e.at - 1e-9), this.runRules();
		for (let { launcher: e, other: t } of this.toLaunch) {
			let n = this.info.get(e), r = this.info.get(t);
			if (!n || !r || !t.isDynamic()) continue;
			let i = `${n.id}|${r.id}`;
			if (this.time - (this.launched.get(i) ?? -9) < fs) continue;
			this.launched.set(i, this.time);
			let a = this.arrow(e, n), o = t.getLinearVelocity(), s = o.x * a.x + o.y * a.y;
			t.setAwake(!0);
			let c = n.props?.kick ?? 11;
			t.setLinearVelocity(new m(o.x + (c - s) * a.x, o.y + (c - s) * a.y)), this.events.push({
				kind: "launch",
				body: n.id,
				other: r.id
			});
		}
		this.toLaunch = [];
	}
	takeEvents() {
		let e = this.events;
		return this.events = [], e;
	}
	signals() {
		return [...this.on];
	}
	shape(e, t) {
		for (let t = e.getFixtureList(); t;) {
			let n = t.getNext();
			e.destroyFixture(t), t = n;
		}
		let n = Qa(t.material), r = t.props?.role, i = 0, a = 0, o = {
			mass: 0,
			center: new m(),
			I: 0
		};
		for (let s of t.shapes) for (let c of As(s, t.kind === "fixed")) c.computeMass(o, t.props?.density ?? n.density), i += o.mass, c.computeMass(o, 1), a += o.mass, e.createFixture({
			shape: c,
			density: t.props?.density ?? n.density,
			friction: t.props?.friction ?? n.friction,
			restitution: r === "trampoline" ? ds : t.props?.restitution ?? n.restitution,
			isSensor: r === "sensor" || !!r && ps.has(r),
			...t.kind === "fixed" ? { filterCategoryBits: ls } : {}
		});
		return this.weights.set(e, Math.max(i, .02)), this.info.set(e, t), this.areas.set(e, Math.max(a, .01)), a;
	}
	warmth(e, t) {
		let n = this.temperature;
		for (let r of this.heaters) {
			let i = r.def.props?.signal;
			(i === void 0 || this.on[i]) && (n += zo(this.gap(this.boxOf(r.body), {
				minX: e,
				minY: t,
				maxX: e,
				maxY: t
			})));
		}
		for (let r of this.fires) n += Wo(this.flameGap(this.boxOf(r.body), {
			minX: e,
			minY: t,
			maxX: e,
			maxY: t
		}));
		for (let r of this.blazes) r.out || (n += Wo(this.flameGap(this.boxOf(r.body), {
			minX: e,
			minY: t,
			maxX: e,
			maxY: t
		})));
		return n;
	}
	boxOf(e) {
		let t = {
			minX: 1e400,
			minY: 1e400,
			maxX: -1e400,
			maxY: -1e400
		}, n = new _();
		for (let r = e.getFixtureList(); r; r = r.getNext()) for (let i = 0; i < r.getShape().getChildCount(); i++) r.getShape().computeAABB(n, e.getTransform(), i), t.minX = Math.min(t.minX, n.lowerBound.x), t.minY = Math.min(t.minY, n.lowerBound.y), t.maxX = Math.max(t.maxX, n.upperBound.x), t.maxY = Math.max(t.maxY, n.upperBound.y);
		return t;
	}
	gap(e, t) {
		return Math.hypot(Math.max(0, e.minX - t.maxX, t.minX - e.maxX), Math.max(0, e.minY - t.maxY, t.minY - e.maxY));
	}
	burn(e) {
		if (this.heaters.length === 0 && this.fires.length === 0 && this.blazes.length === 0) return;
		if (Math.round(this.time / e) % 6 == 0) {
			let t = [...this.heaters.filter((e) => e.def.props?.signal === void 0 || this.on[e.def.props.signal]).map((e) => this.boxOf(e.body))], n = this.fires.map((e) => this.boxOf(e.body));
			for (let e of this.blazes) {
				if (e.out) continue;
				let t = this.boxOf(e.body), r = 0;
				for (let e = 0; e < this.fluid.count && r < ms; e++) this.fluid.x[e] >= t.minX && this.fluid.x[e] <= t.maxX && this.fluid.y[e] >= t.minY && this.fluid.y[e] <= t.maxY && r++;
				let i = Math.max(1e-6, (t.maxX - t.minX) * (t.maxY - t.minY)), a = this.waters.some((e) => Math.max(0, Math.min(t.maxX, e.box.maxX) - Math.max(t.minX, e.box.minX)) * Math.max(0, Math.min(t.maxY, e.box.maxY) - Math.max(t.minY, e.box.minY)) / i > .25);
				r >= ms || a ? (e.out = !0, this.events.push({
					kind: "douse",
					body: e.id
				})) : n.push(t);
			}
			let r = [];
			for (let i of this.tinder) {
				let a = this.boxOf(i.body), o = Qa(this.info.get(i.body).material).ignites, s = this.temperature;
				for (let e of t) s += zo(this.gap(a, e));
				for (let e of n) s += Wo(this.flameGap(e, a));
				i.hot = (this.under.get(i.body) ?? 0) > .3 || this.isDamp(i.body) ? 0 : s >= o ? i.hot + 6 * e : Math.max(0, i.hot - 6 * e), i.hot >= 1.5 && r.push(i);
			}
			for (let e of r) {
				let t = this.info.get(e.body);
				this.tinder = this.tinder.filter((t) => t !== e), this.fires.push({
					id: e.id,
					body: e.body,
					whole: t,
					lost: 0,
					shown: 0,
					rate: Qa(t.material).burns ?? .01
				}), this.events.push({
					kind: "burn",
					body: e.id
				});
			}
		}
		for (let e of this.blazes) if (!e.out) for (let t = e.body.getContactList(); t; t = t.next ?? null) {
			let n = t.other ? this.info.get(t.other) : void 0;
			n && t.other.isDynamic() && t.contact.isTouching() && this.events.push({
				kind: "fire",
				body: e.id,
				other: n.id
			});
		}
		let t = [];
		for (let n of this.fires) {
			if ((this.under.get(n.body) ?? 0) > .3 || this.isDamp(n.body)) {
				this.fires = this.fires.filter((e) => e !== n), this.tinder.push({
					id: n.id,
					body: n.body,
					hot: 0
				});
				continue;
			}
			for (let e = n.body.getContactList(); e; e = e.next ?? null) {
				let t = e.other ? this.info.get(e.other) : void 0;
				t && e.other.isDynamic() && e.contact.isTouching() && this.events.push({
					kind: "fire",
					body: n.id,
					other: t.id
				});
			}
			if (n.lost += n.rate * e, n.lost - n.shown < .003) continue;
			n.shown = n.lost;
			let r = Ho(n.whole, n.lost);
			if (!r) {
				t.push(n);
				continue;
			}
			let { stroke: i, ...a } = n.whole, o = {
				...a,
				...r
			};
			for (let e = n.body.getContactList(); e; e = e.next ?? null) e.other?.setAwake(!0);
			this.shape(n.body, o), n.body.setAwake(!0), this.defs.set(n.id, o), this.melted.push({
				id: n.id,
				now: o
			});
		}
		for (let e of t) {
			let t = this.under_(e.body);
			t && this.marks.push(t), this.remove(e.id), this.melted.push({
				id: e.id,
				now: null
			});
		}
	}
	under_(e) {
		if (this.gravity.length() === 0) return null;
		let t = e.getWorldCenter(), n = new m(this.gravity.x / this.gravity.length(), this.gravity.y / this.gravity.length()), r = null;
		this.world.rayCast(t, new m(t.x + n.x * 40, t.y + n.y * 40), (t, n, i, a) => {
			let o = t.getBody();
			return o === e || t.isSensor() || t.getUserData() ? -1 : (r = {
				host: o,
				point: n.clone(),
				normal: i.clone()
			}, a);
		});
		let i = r;
		return !i || -(i.normal.x * n.x + i.normal.y * n.y) < .8 ? null : {
			host: i.host,
			at: i.host.getLocalPoint(i.point)
		};
	}
	burning() {
		return this.fires.map((e) => e.id);
	}
	doused() {
		return this.blazes.filter((e) => e.out).map((e) => e.id);
	}
	wetness() {
		let e = [], t = /* @__PURE__ */ new Set();
		for (let n of [this.damp, this.soaked]) for (let [r, i] of n) {
			if (t.has(r)) continue;
			let n = Math.max(i, this.damp.get(r) ?? -99, this.soaked.get(r) ?? -99), a = this.wet.has(r) ? 1 : 1 - (this.time - n) / 8, o = this.info.get(r)?.id;
			if (a > 0 && o) {
				t.add(r);
				let n;
				if (this.wet.has(r) && this.time - (this.damp.get(r) ?? -99) > 8) {
					let e = this.boxOf(r), t = this.waters.find((t) => e.maxX > t.box.minX && e.minX < t.box.maxX && e.minY < t.box.maxY && e.maxY > t.box.minY);
					t && !this.dunked.has(r) && (e.maxY <= t.box.maxY ? this.dunked.add(r) : n = t.box.maxY);
				}
				this.wet.has(r) || this.dunked.delete(r), e.push({
					id: o,
					amount: Math.min(1, a),
					...n === void 0 ? {} : { level: n }
				});
			}
		}
		return e;
	}
	scorches() {
		return this.marks.map((e) => {
			let t = e.host.getWorldPoint(e.at);
			return {
				x: t.x,
				y: t.y,
				angle: e.host.getAngle()
			};
		});
	}
	melt(e) {
		if (this.ice.length === 0) return;
		let t = [];
		for (let n of this.ice) {
			let r = n.body.getWorldCenter(), i = this.under.get(n.body) ?? 0, a = Math.max(i, Math.min(1, Math.max(0, ((this.fluid.touched.get(n.body) ?? 0) - 8) / 16)));
			if (n.lost += Io * e * Ro(this.warmth(r.x, r.y)) * (1 + 2 * a), n.lost - n.shown < .0015) continue;
			n.shown = n.lost;
			let o = n.area, s = Ho(n.whole, n.lost);
			if (!s) {
				i < .3 && this.spill(n, o), t.push(n.id);
				continue;
			}
			let { stroke: c, ...l } = n.whole, u = {
				...l,
				...s
			};
			for (let e = n.body.getContactList(); e; e = e.next ?? null) e.other?.setAwake(!0);
			let d = this.shape(n.body, u);
			n.area = d, n.body.setAwake(!0), this.defs.set(n.id, u), this.melted.push({
				id: n.id,
				now: u
			}), i < .3 && this.spill(n, Math.max(0, o - d));
		}
		for (let e of t) this.remove(e), this.melted.push({
			id: e,
			now: null
		}), this.events.push({
			kind: "melt",
			body: e
		});
	}
	random() {
		return this.seed = this.seed * 16807 % 0x7fffffff, this.seed / 0x7fffffff;
	}
	spill(e, t) {
		if (e.water += t, e.water < .0124704) return;
		let n = this.boxOf(e.body), r = this.gravity.length() === 0, i = r ? new m(0, 0) : new m(this.gravity.x / this.gravity.length(), this.gravity.y / this.gravity.length()), a = e.body.getLinearVelocity();
		for (; e.water >= ho;) {
			e.water -= ho;
			let t = this.random(), o = this.random() < .5 ? n.minX - .07 : n.maxX + .07, s = r ? n.minY + (n.maxY - n.minY) * t : i.y <= 0 ? n.minY + .06 + t * .1 : n.maxY - .06 - t * .1;
			this.fluid.add(o, s, a.x, a.y);
		}
	}
	pour(e) {
		let t = e.pose, n = Ya(e, t), r = 0, i = !1;
		for (let a = n.minY + mo / 2; a < n.maxY; a += mo * .866, r++) for (let o = n.minX + mo / 2 + (r % 2 ? mo / 2 : 0); o < n.maxX; o += mo) qa(e, t, [o, a]) && this.fluid.add(o, a) && (i = !0);
		i && this.events.push({
			kind: "pour",
			body: e.id
		});
	}
	runTaps(e) {
		for (let t of this.taps) {
			let n = t.def.props?.signal;
			if (n !== void 0 && !this.on[n]) continue;
			t.owed += 40 * e;
			let r = this.arrow(t.body, t.def), i = Ya(t.def), a = ((t.def.props?.dir ?? 0) % 2 == 0 ? i.maxX - i.minX : i.maxY - i.minY) / 2, o = t.body.getWorldPoint(t.at), s = t.body.getLinearVelocity();
			for (; t.owed >= 2;) {
				if (t.owed -= 2, this.fluid.count + 2 > 900 - this.spare) {
					t.owed = 0;
					break;
				}
				let e = !1;
				for (let t of [-.06, ks]) {
					let n = a + .08;
					this.fluid.add(o.x + r.x * n - r.y * t, o.y + r.y * n + r.x * t, s.x + r.x * 2.5, s.y + r.y * 2.5) || (e = !0);
				}
				if (e) break;
				t.poured || this.events.push({
					kind: "pour",
					body: t.def.id
				}), t.poured = !0;
			}
		}
	}
	isDamp(e) {
		return this.time - (this.damp.get(e) ?? -9) < Os;
	}
	runWater(e) {
		if (this.runTaps(e), this.fluid.count === 0) return;
		let t = this.planets.map((e) => {
			let t = e.body.getWorldPoint(e.at);
			return {
				x: t.x,
				y: t.y,
				mu: e.mu,
				near: .6 * Math.sqrt(e.mu / Cs / Math.PI),
				reach: Math.sqrt(e.mu / ws)
			};
		});
		this.fluid.step(e, this.world, this.gravity.x, this.gravity.y, t, (e) => !e.isSensor() && !e.getUserData());
		for (let [e, t] of this.fluid.touched) {
			if (t >= 3 && e.isDynamic() && this.time - (this.damp.get(e) ?? -9) > .5) {
				let t = this.info.get(e);
				t && e.getLinearVelocity().length() > Ss && this.events.push({
					kind: "splash",
					body: t.id,
					other: t.id
				});
			}
			t >= 2 && this.damp.set(e, this.time), t >= 3 && e.isDynamic() && this.floatLoose(e);
		}
		let n = this.waters.map((e) => e.box), r = this.floor;
		this.fluid.removeWhere((e, t) => t < r || n.some((n) => e > n.minX && e < n.maxX && t > n.minY && t < n.maxY));
	}
	floatLoose(e) {
		if (Math.abs(this.gravity.x) > .01 || this.gravity.y >= 0) return;
		let t = this.boxOf(e), n = .45, r = this.fluid.levelIn(t.minX - n, t.maxX + n, t.minY - .3, t.maxY + 3, 5);
		if (r === null || r <= t.minY) return;
		let i = {
			minX: -1e400,
			maxX: 1e400,
			minY: -1e400,
			maxY: r
		}, a = 0, o = 0, s = {
			mass: 0,
			center: new m(),
			I: 0
		};
		for (let t = e.getFixtureList(); t; t = t.getNext()) {
			let n = t.getShape();
			n.computeMass(s, 1), o += s.mass;
			let r = Ds(this.outline(e, n), i);
			r.area <= 1e-6 || (a += r.area, e.applyForce(new m(0, +-this.gravity.y * r.area), new m(r.cx, r.cy), !0), this.note(e, "float", 0, +-this.gravity.y * r.area, void 0, {
				x: r.cx,
				y: r.cy
			}));
		}
		if (a <= 0) return;
		let c = Math.min(1, a / Math.max(o, 1e-6)), l = e.getLinearVelocity(), u = xs * c;
		e.applyForceToCenter(new m(-l.x * u * e.getMass() * .3, -l.y * u * e.getMass()), !0), this.note(e, "drag", -l.x * u * e.getMass() * .3, -l.y * u * e.getMass()), e.applyTorque(-e.getAngularVelocity() * u * e.getInertia(), !0);
	}
	drops() {
		return {
			count: this.fluid.count,
			x: this.fluid.x,
			y: this.fluid.y,
			vx: this.fluid.vx,
			vy: this.fluid.vy
		};
	}
	wetFloor(e) {
		let t = e.getFixtureA().getFriction(), n = e.getFixtureB().getFriction(), r = Math.min(t, n) < ns ? Math.min(t, n) : Math.sqrt(t * n), i = e.getWorldManifold(null)?.points[0];
		i && this.fluid.near(i.x, i.y, .2) >= 2 && (r = Math.min(r, Lo)), e.setFriction(r);
	}
	takeMelts() {
		let e = this.melted;
		return this.melted = [], e;
	}
	createBody(e) {
		let t = e.props?.role, n = t === "trapdoor" && e.kind === "dynamic", r = this.world.createBody({
			type: (t === "smoke" || t === "fog") && e.kind !== "decor" ? "kinematic" : e.kind === "dynamic" && !n && !(t && ps.has(t)) ? "dynamic" : "static",
			position: new m(e.pose.x, e.pose.y),
			angle: e.pose.angle,
			bullet: e.props?.bullet ?? !1,
			angularDamping: (this.gravity.length() > 0 ? $o : 0) + (e.props?.drag ?? 0),
			linearDamping: (this.gravity.length() > 0 ? rs : 0) + (e.props?.drag ?? 0)
		}), i = this.shape(r, e);
		if (Go(e, Qa(e.material).ignites) && this.tinder.push({
			id: e.id,
			body: r,
			hot: 0
		}), Vo(e) && this.ice.push({
			id: e.id,
			body: r,
			whole: e,
			lost: 0,
			shown: 0,
			area: i,
			water: 0
		}), e.shapes.every((e) => e.type === "circle") && this.round.add(r), t === "gear" && e.shapes[0]?.type === "circle" && this.gears.add(r), t === "fire" && e.kind !== "decor" && this.blazes.push({
			id: e.id,
			body: r,
			out: !1
		}), (t === "smoke" || t === "fog") && e.kind !== "decor" && this.clouds.push(r), t === "fan" || t === "magnet" || t === "electromagnet" || t === "water" || t === "planet" || t === "heater" || t === "tap") {
			let n = Ya(e), a = new m((n.minX + n.maxX) / 2, (n.minY + n.maxY) / 2), o = (e.props?.dir ?? 0) % 2 == 0 ? n.maxY - n.minY : n.maxX - n.minX;
			if (t === "fan") this.fans.push({
				body: r,
				def: e,
				at: a,
				half: Math.max(.4, o / 2)
			});
			else if (t === "magnet" || t === "electromagnet") this.magnets.push({
				body: r,
				at: a
			});
			else if (t === "heater") this.heaters.push({
				body: r,
				def: e,
				at: a
			});
			else if (t === "tap") this.taps.push({
				body: r,
				def: e,
				at: a,
				owed: 0,
				poured: !1
			});
			else if (t === "planet") this.planets.push({
				body: r,
				at: a,
				mu: Cs * Math.max(i, .01)
			});
			else {
				let t = {
					minX: 1e400,
					minY: 1e400,
					maxX: -1e400,
					maxY: -1e400
				}, n = new _();
				for (let e = r.getFixtureList(); e; e = e.getNext()) for (let i = 0; i < e.getShape().getChildCount(); i++) e.getShape().computeAABB(n, r.getTransform(), i), t.minX = Math.min(t.minX, n.lowerBound.x), t.minY = Math.min(t.minY, n.lowerBound.y), t.maxX = Math.max(t.maxX, n.upperBound.x), t.maxY = Math.max(t.maxY, n.upperBound.y);
				this.waters.push({
					body: r,
					id: e.id,
					box: t
				});
			}
		}
		return t === "thruster" && e.kind === "dynamic" && this.thrusters.push({
			body: r,
			def: e,
			force: Math.min(60, 20 * i)
		}), n && this.held.push({
			id: e.id,
			body: r,
			signal: e.props?.signal ?? 0
		}), t === "timer" && this.timers.push({
			id: e.id,
			at: this.time + (e.props?.seconds ?? 2),
			signal: e.props?.signal ?? 0
		}), r;
	}
	add(e) {
		let t = e.props?.role === "sensor" || e.props?.role === "water";
		e.props?.role === "liquid" ? this.pour(e) : e.kind === "decor" && e.props?.role === "timer" ? this.timers.some((t) => t.id === e.id) || this.timers.push({
			id: e.id,
			at: this.time + (e.props.seconds ?? 2),
			signal: e.props.signal ?? 0
		}) : e.kind === "decor" && !t || this.bodies.has(e.id) || (this.bodies.set(e.id, this.createBody(e)), this.defs.set(e.id, e));
	}
	remove(e) {
		let t = this.bodies.get(e);
		if (!t) this.timers = this.timers.filter((t) => t.id !== e);
		else {
			for (let e = t.getContactList(); e; e = e.next ?? null) e.other?.setAwake(!0);
			for (let [e, n] of this.ropes) if (n.a === t || n.b === t) {
				for (let e of n.links) this.world.destroyBody(e);
				this.ropes.delete(e);
			}
			if (this.weights.delete(t), this.areas.delete(t), this.round.delete(t), this.ice = this.ice.filter((e) => e.body !== t), this.heaters = this.heaters.filter((e) => e.body !== t), this.taps = this.taps.filter((e) => e.body !== t), this.damp.delete(t), this.tinder = this.tinder.filter((e) => e.body !== t), this.fires = this.fires.filter((e) => e.body !== t), this.marks = this.marks.filter((e) => e.host !== t), this.gears.delete(t), this.wet.delete(t), this.under.delete(t), this.info.get(t)?.props?.role) {
				let e = this.fans.length + this.magnets.length + this.waters.length + this.planets.length;
				if (this.planets = this.planets.filter((e) => e.body !== t), this.fans = this.fans.filter((e) => e.body !== t), this.magnets = this.magnets.filter((e) => e.body !== t), this.waters = this.waters.filter((e) => e.body !== t), this.thrusters = this.thrusters.filter((e) => e.body !== t), e !== this.fans.length + this.magnets.length + this.waters.length + this.planets.length) for (let e of this.bodies.values()) e.setAwake(!0);
			}
			this.info.delete(t), this.held = this.held.filter((e) => e.body !== t), this.timers = this.timers.filter((t) => t.id !== e), this.world.destroyBody(t), this.bodies.delete(e), this.defs.delete(e);
		}
	}
	note(e, t, n, r, i, a) {
		if (e !== this.watched) return;
		let o = e.getWorldCenter(), s = a ? (a.x - o.x) * r - (a.y - o.y) * n : 0, c = this.acting.find((e) => e.kind === t && e.other === i);
		c ? (c.fx += n, c.fy += r, c.torque = (c.torque ?? 0) + s) : this.acting.push({
			kind: t,
			fx: n,
			fy: r,
			torque: s,
			...i ? { other: i } : {}
		});
	}
	steer(e, t, n, r) {
		let i = this.bodies.get(e);
		if (!i || i.isDynamic() || r <= 0) return;
		i.isKinematic() || i.setKinematic();
		let a = i.getPosition(), o = t - a.x, s = n - a.y;
		Math.hypot(o, s) > 2 ? (i.setTransform(new m(t, n), i.getAngle()), i.setLinearVelocity(new m(0, 0))) : i.setLinearVelocity(new m(o / r, s / r)), i.setAwake(!0);
	}
	move(e, t, n, r) {
		let i = this.bodies.get(e);
		i && (i.setTransform(new m(t, n), r), i.setLinearVelocity(new m(0, 0)), i.setAngularVelocity(0), i.setAwake(!0));
	}
	push(e, t, n, r) {
		let i = this.bodies.get(e);
		i && i.isDynamic() && i.applyForce(new m(t, n), r ? new m(r.x, r.y) : i.getWorldCenter(), !0);
	}
	watch(e, t = !1) {
		this.watched && this.kept && this.watched.setSleepingAllowed(!0), this.watched = e ? this.bodies.get(e) ?? null : null, this.kept = t && !!this.watched && this.watched.isDynamic(), this.watched && this.kept && (this.watched.setSleepingAllowed(!1), this.watched.setAwake(!0)), this.acting = [], this.felt = [];
	}
	forces() {
		let e = this.watched;
		if (!e || !e.isDynamic()) return [];
		let t = [], n = e.getMass();
		this.gravity.length() > 0 && t.push({
			kind: "gravity",
			fx: n * this.gravity.x,
			fy: n * this.gravity.y
		}), t.push(...this.felt.map((e) => ({ ...e })));
		let r = e.getLinearDamping(), i = e.getLinearVelocity();
		if (r > 0 && i.length() > .001) {
			let e = t.find((e) => e.kind === "drag");
			e ? (e.fx -= r * n * i.x, e.fy -= r * n * i.y) : t.push({
				kind: "drag",
				fx: -r * n * i.x,
				fy: -r * n * i.y
			});
		}
		if (this.dt > 0) for (let n = e.getJointList(); n; n = n.next ?? null) {
			let r = n.joint;
			if (!r) continue;
			let i = r.getType(), a = (e, n, r) => {
				if (Math.abs(n) < 1e-6) return;
				let i = t.find((t) => t.kind === e && t.other === r);
				i ? i.torque = (i.torque ?? 0) + n : t.push({
					kind: e,
					fx: 0,
					fy: 0,
					torque: n,
					...r ? { other: r } : {}
				});
			};
			if (i === "gear-joint") {
				let t = r, n = r.getBodyA() === e, i = this.info.get(n ? r.getBodyB() : r.getBodyA())?.id;
				a("gear", t.getReactionTorque(1 / this.dt) * (n ? 1 : t.getRatio()), i);
				continue;
			}
			i === "revolute-joint" && r.isMotorEnabled() && a("motor", r.getMotorTorque(1 / this.dt) * (r.getBodyB() === e ? 1 : -1));
			let o = r.getReactionForce(1 / this.dt), s = r.getBodyB() === e ? 1 : -1, c = r.getBodyB() === e ? r.getBodyA() : r.getBodyB(), l = i === "revolute-joint" ? this.info.has(c) || c.isStatic() ? "pin" : "rope" : i === "weld-joint" ? "glue" : i === "distance-joint" ? "spring" : i === "rope-joint" ? "rope" : i === "pulley-joint" ? "pulley" : "slider", u = s * o.x, d = s * o.y;
			if (Math.hypot(u, d) < 1e-6) continue;
			let f = this.info.get(c)?.id, p = r.getBodyB() === e ? r.getAnchorB() : r.getAnchorA(), m = e.getWorldCenter(), h = (p.x - m.x) * d - (p.y - m.y) * u, g = t.find((e) => e.kind === l && e.other === f);
			g ? (g.fx += u, g.fy += d, g.torque = (g.torque ?? 0) + h) : t.push({
				kind: l,
				fx: u,
				fy: d,
				torque: h,
				...f ? { other: f } : {}
			});
		}
		return t;
	}
	step(e) {
		this.dt = e, this.acting = [];
		let t = Qo * this.gravity.length() / 9.8;
		for (let n of this.bodies.values()) {
			if (!n.isDynamic() || !n.isAwake() || !this.round.has(n)) continue;
			let r = n.getAngularVelocity();
			if (r === 0) continue;
			let i = !1;
			for (let e = n.getContactList(); e && !i; e = e.next ?? null) i = e.contact.isTouching();
			i && n.setAngularVelocity(Math.abs(r) <= t * e ? 0 : r - Math.sign(r) * t * e);
		}
		this.knocks.clear(), this.runPistons(), this.applyForces(), this.runWater(e), this.world.step(e, Xo, Zo), (!this.watched || this.watched.isAwake()) && (this.felt = this.acting), this.afterStep(e), this.melt(e), this.burn(e), this.breakWhatWasHitTooHard();
		for (let e of this.bodies.values()) e.isActive() && e.getPosition().y < this.floor && e.setActive(!1);
	}
	kindle(e) {
		if (this.fires.some((t) => t.id === e)) return !0;
		let t = this.tinder.find((t) => t.id === e);
		if (!t || (this.under.get(t.body) ?? 0) > .3 || this.isDamp(t.body)) return !1;
		let n = this.info.get(t.body);
		return this.tinder = this.tinder.filter((e) => e !== t), this.fires.push({
			id: t.id,
			body: t.body,
			whole: n,
			lost: 0,
			shown: 0,
			rate: Qa(n.material).burns ?? .01
		}), this.events.push({
			kind: "burn",
			body: t.id
		}), !0;
	}
	signal(e, t) {
		e >= 0 && e < this.on.length && this.setSignal(e, t);
	}
	spare = 0;
	magnetic = 1;
	magnetism(e) {
		this.magnetic = Math.max(0, e);
	}
	reserve(e) {
		this.spare = Math.max(0, e);
	}
	relight(e) {
		let t = this.blazes.find((t) => t.id === e);
		return t ? (t.out = !1, !0) : !1;
	}
	blow(e, t, n, r, i) {
		let a = this.fluid, o = 0;
		for (let s = 0; s < a.count; s++) {
			let c = Math.hypot(a.x[s] - e, a.y[s] - t);
			if (c >= n) continue;
			let l = 1 - c / n;
			a.vx[s] = a.vx[s] + (r - a.vx[s]) * l, a.vy[s] = a.vy[s] + (i - a.vy[s]) * l, o++;
		}
		return o;
	}
	spray(e, t, n, r, i, a = 0) {
		let o = 0;
		i = Math.min(i, 900 - this.fluid.count + this.fluid.passing), this.fluid.makeRoom(i);
		for (let s = 0; s < i; s++) {
			let i = s * 2.399963, c = mo * .75 * Math.sqrt(s);
			if (!this.fluid.add(e + Math.cos(i) * c, t + Math.sin(i) * c, n, r, a)) break;
			o++;
		}
		return o;
	}
	air(e, t) {
		return this.airAt(e, t);
	}
	airAt(e, t) {
		let n = this.wind * vs, r = 0;
		for (let i of this.fans) {
			let a = i.def.props?.signal;
			if (a !== void 0 && !this.on[a]) continue;
			let o = i.body.getWorldPoint(i.at), s = this.arrow(i.body, i.def), c = e - o.x, l = t - o.y, u = c * s.x + l * s.y;
			if (u <= 0 || u >= 7 || Math.abs(c * s.y - l * s.x) > i.half + .3) continue;
			let d = 10 * (1 - u / 7);
			n += s.x * d, r += s.y * d;
		}
		return {
			x: n,
			y: r
		};
	}
	flameGap(e, t) {
		let n = Math.max(0, t.minX - e.maxX) - Math.max(0, e.minX - t.maxX), r = Math.max(0, t.minY - e.maxY) - Math.max(0, e.minY - t.maxY), i = Math.hypot(n, r);
		if (i < 1e-6) return 0;
		let a = this.airAt((e.minX + e.maxX) / 2, (e.minY + e.maxY) / 2), o = Math.hypot(a.x, a.y);
		if (o < 1e-6) return i;
		let s = (n * a.x + r * a.y) / (i * o);
		return i / Math.max(1 / _s, 1 + 1.5 * Math.min(1, o / gs) * s);
	}
	applyForces() {
		let e = (e) => e?.props?.signal !== void 0 && !this.on[e.props.signal];
		for (let t of this.thrusters) {
			if (!t.body.isDynamic() || !t.body.isActive() || e(t.def)) continue;
			let n = this.arrow(t.body, t.def);
			t.body.applyForceToCenter(new m(n.x * t.force, n.y * t.force), !0), this.note(t.body, "thrust", n.x * t.force, n.y * t.force);
		}
		for (let e of this.clouds) {
			let t = e.getPosition(), n = this.airAt(t.x, t.y);
			e.setLinearVelocity(new m(n.x * hs, n.y * hs));
		}
		if (!this.wind && !this.fans.length && !this.magnets.length && !this.waters.length && !this.planets.length) return;
		let t = this.planets.map((e) => ({
			body: e.body,
			from: e.body.getWorldPoint(e.at),
			mu: e.mu,
			near: .6 * Math.sqrt(e.mu / Cs / Math.PI),
			reach: Math.sqrt(e.mu / ws)
		})), n = this.fans.filter((t) => !e(t.def)).map((e) => ({
			...e,
			from: e.body.getWorldPoint(e.at),
			d: this.arrow(e.body, e.def)
		})), r = this.magnets.filter((t) => !e(this.info.get(t.body))).map((e) => ({
			body: e.body,
			from: e.body.getWorldPoint(e.at),
			moving: e.body.isDynamic() && e.body.isAwake()
		})), i = new _(), a = {
			mass: 0,
			center: new m(),
			I: 0
		};
		for (let e of this.bodies.values()) {
			if (!e.isDynamic() || !e.isActive()) continue;
			let o = e.getWorldCenter(), s = r.length > 0 && this.info.get(e)?.material === "steel";
			if (!e.isAwake()) {
				if (s && r.some((t) => t.moving && t.body !== e && m.distance(t.from, o) < 5)) e.setAwake(!0);
				else continue;
			}
			let c = Math.sqrt(this.areas.get(e) ?? .01) * (1 - (this.under.get(e) ?? 0)), l = e.getLinearVelocity(), u = this.wind ? ys * c * (this.wind * vs - l.x) : 0, d = 0;
			u && this.note(e, "wind", u, 0);
			for (let t of n) {
				if (t.body === e) continue;
				let n = o.x - t.from.x, r = o.y - t.from.y, i = n * t.d.x + r * t.d.y;
				if (i <= 0 || i >= 7 || Math.abs(n * t.d.y - r * t.d.x) > t.half + c / 2) continue;
				let a = ys * c * (10 * (1 - i / 7) - (l.x * t.d.x + l.y * t.d.y));
				u += t.d.x * a, d += t.d.y * a, this.note(e, "fan", t.d.x * a, t.d.y * a, this.info.get(t.body)?.id);
			}
			if (s) for (let t of r) {
				if (t.body === e) continue;
				let n = t.from.x - o.x, r = t.from.y - o.y, i = Math.hypot(n, r);
				if (i >= 5 || i < 1e-6) continue;
				let a = e.getMass() * 12 * this.magnetic / Math.max(i, bs) ** 2 / i;
				u += n * a, d += r * a, this.note(e, "magnet", n * a, r * a, this.info.get(t.body)?.id), t.body.isDynamic() && (t.body.applyForce(new m(-n * a, -r * a), t.from, !0), this.note(t.body, "magnet", -n * a, -r * a, this.info.get(e)?.id));
			}
			for (let n of t) {
				if (n.body === e) continue;
				let t = n.from.x - o.x, r = n.from.y - o.y, i = Math.hypot(t, r);
				if (i >= n.reach || i < 1e-6) continue;
				let a = e.getMass() * n.mu / Math.max(i, n.near) ** 2 / i;
				u += t * a, d += r * a, this.note(e, "planet", t * a, r * a, this.info.get(n.body)?.id), n.body.isDynamic() && n.body.applyForce(new m(-t * a, -r * a), n.from, !0);
			}
			(u || d) && e.applyForceToCenter(new m(u, d), !1), this.waters.length && this.float(e, i, a);
		}
	}
	float(e, t, n) {
		let r = 0, i = 0, a = null;
		for (let o = e.getFixtureList(); o; o = o.getNext()) {
			let s = o.getShape();
			s.computeMass(n, 1), i += n.mass, s.computeAABB(t, e.getTransform(), 0);
			let c = t.lowerBound, l = t.upperBound, u = null;
			for (let t of this.waters) {
				if (l.x <= t.box.minX || c.x >= t.box.maxX || l.y <= t.box.minY || c.y >= t.box.maxY) continue;
				u ??= this.outline(e, s);
				let n = Ds(u, t.box);
				if (n.area <= 1e-6) continue;
				r += n.area, a = t.id;
				let i = +n.area;
				e.applyForce(new m(-this.gravity.x * i, -this.gravity.y * i), new m(n.cx, n.cy), !1), this.note(e, "float", -this.gravity.x * i, -this.gravity.y * i, void 0, {
					x: n.cx,
					y: n.cy
				});
			}
		}
		if (!a) {
			this.wet.delete(e), this.under.delete(e);
			return;
		}
		let o = e.getLinearVelocity();
		if (!this.wet.has(e)) {
			this.wet.add(e);
			let t = this.info.get(e);
			t && Math.hypot(o.x, o.y) > Ss && this.events.push({
				kind: "splash",
				body: a,
				other: t.id
			});
		}
		this.soaked.set(e, this.time);
		let s = Math.min(1, r / Math.max(i, 1e-6));
		this.under.set(e, s);
		let c = xs * s;
		e.applyForceToCenter(new m(-o.x * c * e.getMass(), -o.y * c * e.getMass()), !1), this.note(e, "drag", -o.x * c * e.getMass(), -o.y * c * e.getMass()), e.applyTorque(-e.getAngularVelocity() * c * e.getInertia(), !1);
	}
	outline(e, t) {
		let n = [];
		if (t.getType() === "circle") {
			let r = t, i = e.getWorldPoint(r.getCenter()), a = r.getRadius();
			for (let e = 0; e < 16; e++) n.push([i.x + Math.cos(e / 16 * Math.PI * 2) * a, i.y + Math.sin(e / 16 * Math.PI * 2) * a]);
		} else if (t.getType() === "polygon") for (let r of t.m_vertices) {
			let t = e.getWorldPoint(r);
			n.push([t.x, t.y]);
		}
		return n;
	}
	breakWhatWasHitTooHard() {
		for (let [e, t] of this.knocks) {
			let n = this.info.get(e), r = n?.id;
			if (!r || !n) continue;
			let i = n.props?.strength ?? Qa(n.material).strength ?? 0;
			if (i <= 0 || t / this.weights.get(e) <= i) continue;
			let a = Jo(n);
			if (a.length < 2 || this.fragments + a.length > Yo) continue;
			let o = e.getPosition(), s = {
				x: o.x,
				y: o.y,
				angle: e.getAngle()
			}, c = e.getLinearVelocity().clone(), l = e.getAngularVelocity();
			this.remove(r);
			let u = a.map((e) => ({
				...e,
				pose: s
			}));
			for (let e of u) {
				this.add(e);
				let t = this.bodies.get(e.id), n = t.getWorldCenter();
				t.setLinearVelocity(new m(c.x - l * (n.y - o.y), c.y + l * (n.x - o.x))), t.setAngularVelocity(l);
			}
			this.fragments += u.length, this.breaks.push({
				id: r,
				pieces: u
			});
		}
	}
	takeBreaks() {
		let e = this.breaks;
		return this.breaks = [], e;
	}
	get(e) {
		let t = this.bodies.get(e);
		if (!t) return;
		let n = t.getPosition(), r = t.getLinearVelocity(), i = t.getWorldCenter();
		return {
			x: n.x,
			y: n.y,
			angle: t.getAngle(),
			vx: r.x,
			vy: r.y,
			omega: t.getAngularVelocity(),
			awake: t.isAwake(),
			knock: (this.knocks.get(t) ?? 0) / this.weights.get(t),
			mass: t.getMass(),
			cx: i.x,
			cy: i.y,
			inertia: Math.max(0, t.getInertia() - t.getMass() * t.getLocalCenter().lengthSquared())
		};
	}
	ropePath(e) {
		let t = this.ropes.get(e);
		if (t) return t.links.map((e) => {
			let t = e.getPosition();
			return [t.x, t.y];
		});
	}
	takeImpact() {
		let e = this.impact;
		return this.impact = 0, e;
	}
	ids() {
		return [...this.bodies.keys()];
	}
	destroy() {
		this.ropes.clear(), this.bodies.clear();
	}
};
function Ms(e) {
	return new js(e);
}
// src/sim/simulation.ts
var Ns = 1 / 60;
export { ho as DROP_AREA, mo as DROP_SPACING, _o as MAX_DROPS, Ns as STEP, $a as allMaterials, Ms as createPlanckWorld, ro as emptyScene, Qa as getMaterial, so as validateScene };
