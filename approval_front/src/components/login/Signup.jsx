export const Signup = () => {
  const handleSignup = (e) => {
    e.preventDefault();
  };

  return (
    <div className="mx-auto max-w-[400px] p-6 bg-green-100">
      <div className="text-2xl font-bold mb-4 text-center text-gray-400">
        회원가입
      </div>
      <form onClick={handleSignup}>
        <label htmlFor="">
          ID:
          <input
            type="text"
            name="id"
            placeholder="아이디"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </label>
        <label htmlFor="">
          Password:
          <input
            type="password"
            name="pw"
            placeholder="비밀번호"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </label>
        <label htmlFor="">
          Name:
          <input
            type="text"
            name="name"
            placeholder="이름"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </label>
        <label htmlFor="">
          Position:
          <input
            type="text"
            name="position"
            placeholder="포지션"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </label>
        <button className="border rounded-lg px-3 py-2 cursor:pointer bg-yellow-200">
          회원가입
        </button>
      </form>
    </div>
  );
};
