import { describe, expect, it } from 'vitest'
import { getTargetRotation, hasOwnRotation, shiftRotations, toMicroRotation, toStoredRotation } from '../../src/Utils/orientation'

function buildTarget(rotation) {
    const selector = {
        type: 'FragmentSelector',
        value: 'xywh=0,0,10,10'
    }

    if (rotation === null) {
        return {
            source: 'image',
            selector
        }
    }

    return {
        source: 'image',
        selector: {
            ...selector,
            refinedBy: {
                type: 'ImageApiSelector',
                rotation: String(rotation)
            }
        }
    }
}

describe('hasOwnRotation', () => {
    it('is false when no target carries an angle', () => {
        const annotation = {
            id: 'a',
            target: buildTarget(null)
        }

        expect(hasOwnRotation(annotation)).toBe(false)
    })

    it('is true as soon as one target carries an angle', () => {
        const annotation = {
            id: 'a',
            target: [buildTarget(null), buildTarget(120)]
        }

        expect(hasOwnRotation(annotation)).toBe(true)
    })
})

describe('shiftRotations', () => {
    it('turns every stored angle by the delta and wraps around the full turn', () => {
        const annotations = [
            {
                id: 'a',
                target: buildTarget(120)
            },
            {
                id: 'b',
                target: [buildTarget(300), buildTarget(0)]
            }
        ]

        const [first, second] = shiftRotations(annotations, 90)

        expect(getTargetRotation(first.target)).toBe(210)
        expect(second.target.map(getTargetRotation)).toEqual([30, 90])
    })

    it('leaves the targets that follow the project untouched', () => {
        const annotations = [
            {
                id: 'a',
                target: buildTarget(null)
            }
        ]

        expect(shiftRotations(annotations, 90)).toEqual(annotations)
    })
})

describe('toMicroRotation', () => {
    it('reads a target with no angle as following the project', () => {
        expect(toMicroRotation(null, 90)).toBe(0)
    })

    it('measures the gap between the stored angle and the project rotation', () => {
        expect(toMicroRotation(180, 90)).toBe(90)
        expect(toMicroRotation(105, 90)).toBe(15)
    })

    it('reads a stored angle of 0 on a turned project as a gap, not as nothing', () => {
        expect(toMicroRotation(0, 90)).toBe(270)
    })

    it('treats a project with no rotation setting as unturned', () => {
        expect(toMicroRotation(180, undefined)).toBe(180)
    })
})

describe('toStoredRotation', () => {
    it('stores nothing when the gap is null', () => {
        expect(toStoredRotation(0, 90)).toBe(null)
        expect(toStoredRotation(360, 90)).toBe(null)
    })

    it('stores the project rotation plus the gap', () => {
        expect(toStoredRotation(90, 90)).toBe(180)
        expect(toStoredRotation(15, 90)).toBe(105)
    })

    it('stores an explicit 0 when the gap brings the image back upright', () => {
        expect(toStoredRotation(270, 90)).toBe(0)
    })

    it('treats a project with no rotation setting as unturned', () => {
        expect(toStoredRotation(180, undefined)).toBe(180)
    })
})

describe('micro and stored rotations', () => {
    it('round-trip for every quarter turn of the project', () => {
        const projectRotations = [0, 90, 180, 270]
        const microRotations = [0, 15, 90, 180, 270]

        projectRotations.forEach(projectRotation => {
            microRotations.forEach(microRotation => {
                const storedRotation = toStoredRotation(microRotation, projectRotation)

                expect(toMicroRotation(storedRotation, projectRotation)).toBe(microRotation)
            })
        })
    })
})
