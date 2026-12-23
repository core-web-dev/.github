import test from 'node:test'
import assert from 'node:assert/strict'
import {dragFrame,firstFrame,lastFrame,framePack,unpack,packFrames,stride} from './scrubFrames.ts'

test('subpixel gestures, reversal and timeline limits',()=>{
  const mid=dragFrame(firstFrame,350,100)
  assert.ok(dragFrame(mid,0.5,100)>mid)
  assert.equal(dragFrame(dragFrame(mid,7,100),-7,100),mid)
  assert.equal(dragFrame(mid,-999,100),firstFrame)
  assert.equal(dragFrame(mid,999,100),lastFrame)
  assert.equal((framePack(lastFrame)+1)*packFrames,lastFrame-firstFrame+1)
})
// Synthetic RIFF headers test framing, not image decoding.
function stream(count) {
  const part=Buffer.from('524946460400000057454250','hex')
  const bytes=Buffer.concat(Array(count).fill(part))
  return new ReadableStream({start(controller){
    for(let i=0;i<bytes.length;i+=7) controller.enqueue(bytes.subarray(i,i+7))
    controller.close()
  }})
}
test('interleaved streams cover the entire pack once',async()=>{
  const frames=[]
  for(const detail of [false,true]){
    const count=detail?packFrames-packFrames/stride:packFrames/stride
    await unpack(stream(count),0,detail,(frame,blob)=>{
      assert.equal(blob.type,'image/webp')
      frames.push(frame)
    })
  }
  assert.deepEqual(frames.sort((a,b)=>a-b),Array.from({length:packFrames},(_,i)=>i+firstFrame))
})
test('rejects incomplete or oversized sets',async()=>{
  await assert.rejects(unpack(stream(1),0,false,()=>{}),/Incomplete/)
  await assert.rejects(unpack(stream(packFrames),0,false,()=>{}),/Too many/)
})
